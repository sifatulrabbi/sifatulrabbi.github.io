I'm building a product that watches public sources for signs that an organization may need something, works out whether that makes a lead, and drafts the outreach for a person to approve. Most of that work is slow and out of my hands: paid APIs, language models, and people who may answer tomorrow.

It is still in development, so there are no production numbers here. This is about the design, and the failures it is tested against.

## The problem

The backend has four working parts. **Setup** holds what a customer sells. **Discovery** finds signals. **Analysis** turns signals into leads. **Engage** prepares the outreach. I wanted two things from them:

- One part can be down, slow or rewritten without the others noticing.
- When a process dies halfway, no work is lost and no change is made twice.

One long Temporal workflow, from search to sent message, would have handled the crashes but tied the four parts together again. A job table in PostgreSQL would have kept them apart, but waiting, repeating and resuming would have been mine to write.

## The rule

So I use both, and split them by one question: does this cross a boundary, or does it last?

| Tool                        | Used for                                            | Never for                           |
| --------------------------- | --------------------------------------------------- | ----------------------------------- |
| An event on NATS JetStream  | Telling another part that something happened        | Asking another part to do something |
| A command on NATS JetStream | Handing a quick step to a consumer in the same part | Crossing to another part            |
| A Temporal workflow         | Work inside one part that waits, repeats or lasts   | Connecting two parts                |

[![Setup, Discovery, Analysis and Engage exchange events over NATS JetStream. Discovery and Engage each run Temporal workflows inside their own boundary.](/posts/nats-jetstream-and-temporal/parts.svg)](/posts/nats-jetstream-and-temporal/parts.svg)

An event says what happened, in the past tense: `signal.collected`, `lead.accepted`. It never says what should happen next, so the part that publishes it doesn't need to know who listens. The diagram shows three of the nine events between the parts.

PostgreSQL stays the source of truth. Temporal decides what happens next and when. The database records what is, and screens only ever read the database.

## Sending an event without losing it

Saving a lead and publishing `lead.accepted` are two writes to two systems. If the process dies between them, one is missing. So the event is first saved as a row in an outbox table, in the same transaction as the change:

```python
async with database.transaction() as connection:
    await save_lead(connection, lead)
    await add_to_outbox(connection, LeadAccepted(...), cause)
```

Both are saved or neither is. A small relay process reads the outbox and publishes to JetStream. If it crashes after publishing but before marking the row, it publishes the row again.

## Receiving it twice

That means every consumer has to expect duplicates. Each one records the message ID in the same transaction as its own change:

```sql
insert into processed_messages (consumer, message_id)
values (%s, %s)
on conflict do nothing
```

If no row was inserted, the message was already handled and the consumer stops there.

Model and API calls can take minutes, and I don't want a transaction open for that long. Consumers that make them have two steps: `prepare` reads and calls, then `write` saves everything in one short transaction. A crash in between can repeat the call, but never the change.

## Turning an event into a workflow

When Engage receives `lead.accepted`, a consumer starts a Temporal workflow. The workflow ID comes from the lead:

```python
await client.start_workflow(
    Outreach.run,
    start,
    id=f"outreach-{lead_id}",
    task_queue="outreach",
    id_reuse_policy=WorkflowIDReusePolicy.REJECT_DUPLICATE,
)
```

A second delivery asks for the same ID, and Temporal refuses it. If Temporal is down, the message waits in JetStream and is tried again later.

Inside, the workflow only puts steps in order. Each step is an activity that is safe to repeat. When Discovery collects a page of results, one transaction saves the signals, their events and the cursor for the next page. If that activity runs again, it sees the page is done and returns the saved cursor.

## Three details that are easy to miss

**"Not now" is not a failure.** JetStream counts every delivery. If that count also limited retries, a message waiting for a rate limit would use them all up without ever failing. So I count in PostgreSQL instead. A real error gets five tries, then the message is parked for me to look at and replay. A rate limit or an outage can wait up to 24 hours and costs no tries.

**Waiting messages can block healthy ones.** By default, a JetStream consumer stops handing out messages once 1,000 are unacknowledged, and delayed ones count. One provider outage could stall everything behind it. I removed that limit, and a test puts a healthy message behind a thousand waiting ones.

**A restored database and a message broker disagree.** After a restore, I start JetStream empty and publish the whole outbox again. Consumers skip what they had already done and pick up what was in flight.

## How it is tested

- An end-to-end check stops each of the four parts in turn and sends work to all of them. The others must keep working, and the stopped one must catch up once it is back.
- Another restores the database to a point in time while a lead is in flight. There must be exactly one lead and one outreach at the end.
- The main consumer tests run twice: on an in-memory bus and on a real NATS server.
- Workflow tests skip time instead of waiting, so hours of waiting pass in moments.

## What it costs

There is more to run: NATS, Temporal and the relay, next to PostgreSQL and the app, all on one Linux server. Each part keeps its own copy of what it needs from the others, so a change takes a moment to arrive everywhere. And an event is a promise: once other parts read it, it can only gain optional fields. Anything else is a new version.

That is a lot of machinery for an app where every request finishes in a second. Here, where most of the work is waiting on someone else, it means a crash or an outage is a delay and not a cleanup job.
