import {
  PostEffect,
  SEMANTIC_POSITION,
  ShaderUtils,
  type GraphicsDevice,
  type RenderTarget,
  type Shader,
  type Vec4
} from 'playcanvas';

export class WetRoadSsrEffect extends PostEffect {
  shader: Shader;
  wetStrength = 0.85;

  constructor(device: GraphicsDevice) {
    super(device);
    this.needsDepthBuffer = false;

    const fragment = /* glsl */ `
      uniform sampler2D uColorBuffer;
      uniform float uWetStrength;
      varying vec2 vUv0;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      vec3 sampleBright(vec2 uv) {
        vec3 s = texture2D(uColorBuffer, uv).rgb;
        float b = smoothstep(0.42, 0.92, luma(s));
        return s * b;
      }

      void main() {
        vec4 base = texture2D(uColorBuffer, vUv0);

        float road = smoothstep(0.6, 0.36, vUv0.y);
        float edgeFade = smoothstep(0.0, 0.16, vUv0.x) * smoothstep(0.0, 0.16, 1.0 - vUv0.x);
        edgeFade *= smoothstep(0.0, 0.1, vUv0.y);
        if (road * edgeFade * uWetStrength < 0.001) {
          gl_FragColor = base;
          return;
        }

        vec2 cell = floor(vUv0 * vec2(150.0, 85.0));
        float puddle = smoothstep(0.58, 0.9, hash(cell));
        float rough = 1.0 - puddle;
        float blur = mix(0.0015, 0.011, rough);

        vec2 reflUv = vec2(vUv0.x, clamp(1.02 - vUv0.y * 0.94, 0.03, 0.97));

        vec3 refl = vec3(0.0);
        refl += sampleBright(reflUv);
        refl += sampleBright(reflUv + vec2(blur, 0.0));
        refl += sampleBright(reflUv - vec2(blur, 0.0));
        refl += sampleBright(reflUv + vec2(0.0, blur * 0.6));
        refl += sampleBright(reflUv - vec2(0.0, blur * 0.6));
        refl += sampleBright(reflUv + vec2(blur, blur));
        refl *= 0.166;

        float spec = road * edgeFade * uWetStrength * mix(0.22, 0.58, puddle);
        vec3 outRgb = base.rgb + refl * spec;
        gl_FragColor = vec4(outRgb, base.a);
      }
    `;

    this.shader = ShaderUtils.createShader(device, {
      uniqueName: 'WetRoadSsrShader',
      attributes: { aPosition: SEMANTIC_POSITION },
      vertexGLSL: PostEffect.quadVertexShader,
      fragmentGLSL: fragment
    });
  }

  render(inputTarget: RenderTarget, outputTarget: RenderTarget | null, rect?: Vec4): void {
    const scope = this.device.scope;
    scope.resolve('uColorBuffer').setValue(inputTarget.colorBuffer);
    scope.resolve('uWetStrength').setValue(this.wetStrength);
    this.drawQuad(outputTarget, this.shader, rect);
  }
}