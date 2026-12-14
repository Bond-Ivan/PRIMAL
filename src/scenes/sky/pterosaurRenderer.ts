import {
  GLIDE_OFFSET_Y,
  RIG_HEIGHT,
  RIG_WIDTH,
  rigAsset,
  wings,
  type Landmark,
  type WingSide,
} from "./pterosaurRigConfig";
import {
  deformPoint,
  MESH_TRIANGLES,
  MESH_VERTICES,
  meshIndices,
  minimumTriangleArea,
  wingVertices,
} from "./pterosaurMesh";

const vertexSource = `
attribute vec2 a_position;
attribute vec2 a_uv;
uniform vec2 u_resolution;
varying vec2 v_uv;
void main() {
  vec2 clip = a_position / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
}`;

const fragmentSource = `
precision mediump float;
uniform sampler2D u_texture;
varying vec2 v_uv;
void main() { gl_FragColor = texture2D(u_texture, v_uv); }`;

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const result = gl.createShader(type);
  if (!result) throw new Error("Could not create pterosaur shader");
  gl.shaderSource(result, source);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS))
    throw new Error(String(gl.getShaderInfoLog(result)));
  return result;
}

function program(gl: WebGLRenderingContext) {
  const result = gl.createProgram();
  if (!result) throw new Error("Could not create pterosaur program");
  const vertex = shader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(result, vertex);
  gl.attachShader(result, fragment);
  gl.linkProgram(result);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS))
    throw new Error(String(gl.getProgramInfoLog(result)));
  return result;
}

async function texture(gl: WebGLRenderingContext, source: string) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const result = gl.createTexture();
  if (!result) throw new Error("Could not create pterosaur texture");
  gl.bindTexture(gl.TEXTURE_2D, result);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return result;
}

export interface RigRenderer {
  draw(deflection: number, side?: WingSide | "both"): void;
  resize(quality: "full" | "light"): void;
  point(side: WingSide, source: Landmark, deflection: number): Landmark;
  silhouette(body: HTMLImageElement): HTMLCanvasElement;
  dispose(): void;
}

export async function createRigRenderer(
  canvas: HTMLCanvasElement,
): Promise<RigRenderer> {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) throw new Error("WebGL is unavailable for the pterosaur rig");
  const activeProgram = program(gl);
  const buffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  if (!buffer || !indexBuffer) throw new Error("Could not allocate wing mesh");
  const indices = meshIndices();
  const left = new Float32Array(MESH_VERTICES * 4);
  const right = new Float32Array(MESH_VERTICES * 4);
  const [leftTexture, rightTexture] = await Promise.all([
    texture(gl, rigAsset("wing-left-glide")),
    texture(gl, rigAsset("wing-right-glide")),
  ]);
  gl.useProgram(activeProgram);
  gl.uniform2f(
    gl.getUniformLocation(activeProgram, "u_resolution"),
    RIG_WIDTH,
    RIG_HEIGHT,
  );
  const position = gl.getAttribLocation(activeProgram, "a_position");
  const uv = gl.getAttribLocation(activeProgram, "a_uv");
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 16, 0);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 16, 8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);

  const draw = (deflection: number, side: WingSide | "both" = "both") => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const wing of ["left", "right"] as const) {
      if (side !== "both" && side !== wing) continue;
      const vertices = wingVertices(
        wing,
        deflection,
        wing === "left" ? left : right,
      );
      const area = minimumTriangleArea(vertices, indices);
      if (!(area > 0)) throw new Error(`${wing} wing mesh inverted: ${area}`);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
      gl.bindTexture(
        gl.TEXTURE_2D,
        wing === "left" ? leftTexture : rightTexture,
      );
      gl.drawElements(gl.TRIANGLES, MESH_TRIANGLES * 3, gl.UNSIGNED_SHORT, 0);
      canvas.dataset[`${wing}TriangleArea`] = area.toFixed(2);
    }
    canvas.dataset.wingDeflection = deflection.toFixed(4);
  };

  const resize = (quality: "full" | "light") => {
    const width = Math.max(
      320,
      Math.min(
        quality === "light" ? 960 : 1600,
        Math.ceil(
          canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2),
        ),
      ),
    );
    const height = Math.round((width * RIG_HEIGHT) / RIG_WIDTH);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  };

  return {
    draw,
    resize,
    point: deformPoint,
    silhouette(body) {
      const result = document.createElement("canvas");
      result.width = RIG_WIDTH;
      result.height = RIG_HEIGHT;
      const context = result.getContext("2d")!;
      context.drawImage(canvas, 0, 0, RIG_WIDTH, RIG_HEIGHT);
      context.drawImage(body, 0, GLIDE_OFFSET_Y);
      const pixels = context.getImageData(0, 0, RIG_WIDTH, RIG_HEIGHT);
      for (let index = 0; index < pixels.data.length; index += 4)
        pixels.data[index] =
          pixels.data[index + 1] =
          pixels.data[index + 2] =
            0;
      context.putImageData(pixels, 0, 0);
      return result;
    },
    dispose() {
      gl.deleteTexture(leftTexture);
      gl.deleteTexture(rightTexture);
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(activeProgram);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export function rigGeometry(deflection: number) {
  return (Object.keys(wings) as WingSide[]).map((side) => ({
    side,
    vertices: wingVertices(side, deflection),
    triangles: meshIndices(),
  }));
}
