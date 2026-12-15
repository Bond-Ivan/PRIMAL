import{c as N,m as n}from"./ExpeditionPage-BjBYMcIq.js";import"./react-vendor-3vOOlg7P.js";import"./index-CcF6d74a.js";import"./motion-vendor-Jiz4vAvE.js";import"./KingScaleComparison-BYkrvI_R.js";import"./progress-BHzblXSq.js";const L="/PRIMAL/assets-optimized/scene-05",y=`
attribute vec2 a_position;
attribute vec2 a_uv;
uniform vec2 u_resolution;
varying vec2 v_uv;
void main() {
  vec2 clip = a_position / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
}`,X=`
precision highp float;
uniform sampler2D u_texture;
uniform sampler2D u_mask;
uniform float u_seconds;
uniform float u_strength;
uniform vec2 u_sourceSize;
varying vec2 v_uv;
float primalCaustics(vec2 q, float t) {
  float u=q.x+.19*sin(1.7*q.y+.73*t)+.12*sin(.9*q.x+1.35*q.y-.43*t);
  float v=q.y+.22*sin(1.4*q.x-.62*t)+.11*sin(1.25*q.x-.85*q.y+.91*t);
  float a=abs(sin(u*3.14159265+v*.78+.58*t));
  float b=abs(sin(v*3.14159265-u*.88-.49*t));
  float c=abs(sin((u+v)*2.1+.65*sin(u*.75)-.36*t));
  float f=1.0-smoothstep(.025,.215,min(a,b));
  float g=1.0-smoothstep(.018,.168,c);
  return clamp(.77*f+.40*g,0.0,1.0);
}
vec4 primalApplyCaustics(vec4 sourceColor, float receiver, vec2 q, float seconds, float strength) {
  float k=primalCaustics(q,seconds)*clamp(receiver,0.0,1.0)*max(strength,0.0);
  vec3 rgb=clamp(sourceColor.rgb*(1.0+k*vec3(.83,.98,.79))+k*vec3(.058,.083,.073),0.0,1.0);
  return vec4(rgb,sourceColor.a);
}
void main() {
  vec4 color = texture2D(u_texture, v_uv);
  if (color.a < .002) discard;
  float receiver = texture2D(u_mask, v_uv).r;
  vec2 q = (v_uv * u_sourceSize) / 190.0;
  gl_FragColor = primalApplyCaustics(color, receiver, q, u_seconds, u_strength);
}`;function F(t,e,o){const r=t.createShader(e);if(!r)throw new Error("Could not allocate mosasaur shader");if(t.shaderSource(r,o),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS))throw new Error(String(t.getShaderInfoLog(r)));return r}function Y(t){const e=t.createProgram();if(!e)throw new Error("Could not allocate mosasaur program");const o=F(t,t.VERTEX_SHADER,y),r=F(t,t.FRAGMENT_SHADER,X);if(t.attachShader(e,o),t.attachShader(e,r),t.linkProgram(e),t.deleteShader(o),t.deleteShader(r),!t.getProgramParameter(e,t.LINK_STATUS))throw new Error(String(t.getProgramInfoLog(e)));return e}async function C(t,e){const o=new Image;o.src=e,await o.decode();const r=t.createTexture();if(!r)throw new Error("Could not allocate mosasaur texture");return t.bindTexture(t.TEXTURE_2D,r),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),r}async function H(t){var d;const e=t.getContext("webgl",{alpha:!0,antialias:!0,premultipliedAlpha:!1,preserveDrawingBuffer:!1});if(!e)throw new Error("WebGL unavailable for mosasaur");let o=null,r=null,s=null,u=null,c=null,m=null;try{const a=N();if(o=Y(e),r=e.createBuffer(),s=e.createBuffer(),u=e.createBuffer(),!r||!s||!u)throw new Error("Could not allocate mosasaur mesh buffers");e.bindBuffer(e.ARRAY_BUFFER,r),e.bufferData(e.ARRAY_BUFFER,a.positions.byteLength,e.DYNAMIC_DRAW),e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,a.uv,e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,u),e.bufferData(e.ELEMENT_ARRAY_BUFFER,a.indices,e.STATIC_DRAW),[c,m]=await Promise.all([C(e,`${L}/s05-mosasaur-rig.webp`),C(e,`${L}/s05-mosasaur-rig-caustics-mask.png`)]);const i=o,l=r,R=s,T=u,A=c,x=m;e.useProgram(i);const h=e.getAttribLocation(i,"a_position"),p=e.getAttribLocation(i,"a_uv");e.bindBuffer(e.ARRAY_BUFFER,l),e.enableVertexAttribArray(h),e.vertexAttribPointer(h,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,R),e.enableVertexAttribArray(p),e.vertexAttribPointer(p,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,T),e.uniform2f(e.getUniformLocation(i,"u_resolution"),n.texture.size[0],n.texture.size[1]),e.uniform2f(e.getUniformLocation(i,"u_sourceSize"),n.texture.size[0],n.texture.size[1]),e.uniform1i(e.getUniformLocation(i,"u_texture"),0),e.uniform1i(e.getUniformLocation(i,"u_mask"),1);const w=e.getUniformLocation(i,"u_seconds"),D=e.getUniformLocation(i,"u_strength");e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.disable(e.DEPTH_TEST);let _=0,v=0;const U=(f,b,g,I,B=f)=>{if(e.isContextLost())return!1;const M=performance.now(),P=t.clientWidth;if(!P)return!1;const E=Math.max(320,Math.min(I==="light"?960:1600,Math.round(P*Math.min(devicePixelRatio||1,2)))),S=Math.round(E*n.texture.size[1]/n.texture.size[0]);return(t.width!==E||t.height!==S)&&(t.width=E,t.height=S),a.poseAtTime(f,b),e.viewport(0,0,t.width,t.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(i),e.bindBuffer(e.ARRAY_BUFFER,l),e.bufferSubData(e.ARRAY_BUFFER,0,a.positions),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,x),e.uniform1f(w,B),e.uniform1f(D,g),e.drawElements(e.TRIANGLES,a.indices.length,e.UNSIGNED_SHORT,0),_++,v+=performance.now()-M,t.dataset.rigFrame=String(_),t.dataset.rigPhase=(f/n.motion.periodSeconds%1*360).toFixed(1),t.dataset.rigStrength=b.toFixed(3),t.dataset.rigCausticTime=B.toFixed(2),_%30===0&&(t.dataset.rigDrawMs=(v/_).toFixed(2)),!0};return U(0,0,0,"full"),{draw:U,projectSourcePoint:a.projectSourcePoint,dispose(){var f;e.deleteTexture(A),e.deleteTexture(x),e.deleteBuffer(l),e.deleteBuffer(R),e.deleteBuffer(T),e.deleteProgram(i),t.isConnected||(f=e.getExtension("WEBGL_lose_context"))==null||f.loseContext()}}}catch(a){throw c&&e.deleteTexture(c),m&&e.deleteTexture(m),r&&e.deleteBuffer(r),s&&e.deleteBuffer(s),u&&e.deleteBuffer(u),o&&e.deleteProgram(o),t.isConnected||(d=e.getExtension("WEBGL_lose_context"))==null||d.loseContext(),a}}export{H as createMosasaurRenderer};
