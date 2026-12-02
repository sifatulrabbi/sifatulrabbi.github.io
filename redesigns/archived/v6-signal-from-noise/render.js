window.createFieldRenderer = (canvas) => {
  const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, antialias: false, alpha: false, depth: false });
  return gl ? webgl(canvas, gl) : canvas2d(canvas);

  function webgl(canvas, gl) {
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = (vs, fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      return p;
    };
    const dots = program(
      `attribute vec3 a; uniform vec2 res; uniform float dpr;
       void main(){ gl_Position = vec4(a.x / res.x * 2.0 - 1.0, 1.0 - a.y / res.y * 2.0, 0.0, 1.0); gl_PointSize = a.z * dpr; }`,
      `precision mediump float; uniform vec4 color;
       void main(){ vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); gl_FragColor = vec4(color.rgb, color.a * smoothstep(0.25, 0.12, d)); }`
    );
    const veil = program(
      `attribute vec2 q; void main(){ gl_Position = vec4(q, 0.0, 1.0); }`,
      `precision mediump float; uniform vec4 color; void main(){ gl_FragColor = color; }`
    );
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pts = gl.createBuffer();
    const loc = {
      a: gl.getAttribLocation(dots, "a"),
      res: gl.getUniformLocation(dots, "res"),
      dpr: gl.getUniformLocation(dots, "dpr"),
      dotColor: gl.getUniformLocation(dots, "color"),
      q: gl.getAttribLocation(veil, "q"),
      veilColor: gl.getUniformLocation(veil, "color"),
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    let W = 0, H = 0, dpr = 1;
    const rgb = (c) => c.map((v) => v / 255);
    return {
      kind: "webgl",
      resize(w, h, d, bg) {
        W = w; H = h; dpr = d;
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
        gl.viewport(0, 0, canvas.width, canvas.height);
        const [r, g, b] = rgb(bg);
        gl.clearColor(r, g, b, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      },
      fade(bg, a) {
        gl.useProgram(veil);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(loc.q);
        gl.vertexAttribPointer(loc.q, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4f(loc.veilColor, ...rgb(bg), a);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      points(buf, count, color, a) {
        gl.useProgram(dots);
        gl.bindBuffer(gl.ARRAY_BUFFER, pts);
        gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, count * 3), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(loc.a);
        gl.vertexAttribPointer(loc.a, 3, gl.FLOAT, false, 0, 0);
        gl.uniform2f(loc.res, W, H);
        gl.uniform1f(loc.dpr, dpr);
        gl.uniform4f(loc.dotColor, ...rgb(color), a);
        gl.drawArrays(gl.POINTS, 0, count);
      },
    };
  }

  function canvas2d(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let W = 0, H = 0;
    return {
      kind: "2d",
      resize(w, h, d, bg) {
        W = w; H = h;
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        ctx.fillStyle = `rgb(${bg})`;
        ctx.fillRect(0, 0, W, H);
      },
      fade(bg, a) {
        ctx.fillStyle = `rgba(${bg},${a})`;
        ctx.fillRect(0, 0, W, H);
      },
      points(buf, count, color, a) {
        ctx.fillStyle = `rgba(${color},${a})`;
        for (let i = 0; i < count; i++) {
          const s = buf[i * 3 + 2] * 0.7;
          ctx.fillRect(buf[i * 3], buf[i * 3 + 1], s, s);
        }
      },
    };
  }
};
