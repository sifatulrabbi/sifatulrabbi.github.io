import { profile } from "@/content/profile";
import { ASCII_ART } from "../data/aboutMe";

export default function Welcome({ about }: { about: string }) {
  return (
    <div className="shell-welcome">
      <h1 aria-label={profile.name}>
        <span aria-hidden="true">{ASCII_ART}</span>
      </h1>
      <div className="shell-intro">
        <p className="shell-role">
          <strong>{profile.hero.title}</strong>
          <span>{profile.hero.focus}</span>
        </p>
        <p>{about}</p>
        <p className="shell-availability">{profile.availability}</p>
      </div>
    </div>
  );
}
