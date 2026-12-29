import {
  PostEffect,
  SEMANTIC_POSITION,
  ShaderUtils,
  type GraphicsDevice,
  type RenderTarget,
  type Shader,
  type Vec4
} from 'playcanvas';

export function motionBlurStrengthFromMph(mph: number): number {
  return Math.max(0, Math.min(1, (mph - 6) / 72));
}

/** Approximate screen-space smear from speed, steer, and yaw (chase cam). */
export function screenMotionVector(mph: number, steer: number, yawRateDegPerSec: number): {
  x: number;
  y: number;
  strength: number;
} {
  const strength = motionBlurStrengthFromMph(mph);
  const s = mph / 88;
  const x = (steer * 0.014 + yawRateDegPerSec * 0.00042) * s;
  const y = s * 0.032;
  return { x, y, strength };
}

export class DrivingMotionBlurEffect extends PostEffect {
  shader: Shader;
  velocityX = 0;
  velocityY = 0;
  strength = 0;

  constructor(device: GraphicsDevice) {
    super(device);

    const fragment = /* glsl */ `
      uniform sampler2D uColorBuffer;
      uniform vec2 uVelocity;
      uniform float uStrength;
      varying vec2 vUv0;

      float carShield(vec2 uv) {
        vec2 p = (uv - vec2(0.5, 0.21)) / vec2(0.1, 0.15);
        return 1.0 - smoothstep(0.2, 1.0, dot(p, p));
      }

      float blurMask(vec2 uv) {
        float sides = smoothstep(0.08, 0.38, abs(uv.x - 0.5));
        float road = smoothstep(0.64, 0.26, uv.y);
        float skyline = smoothstep(0.34, 0.52, uv.y) * sides;
        return max(max(sides * 0.92, road), skyline) * carShield(uv) * uStrength;
      }

      void main() {
        vec4 base = texture2D(uColorBuffer, vUv0);
        float mask = blurMask(vUv0);
        if (mask < 0.001) {
          gl_FragColor = base;
          return;
        }
        vec2 vel = uVelocity * mask;
        vec3 acc = base.rgb;
        float w = 1.0;
        acc += texture2D(uColorBuffer, clamp(vUv0 - vel * 1.0, 0.01, 0.99)).rgb; w += 1.0;
        acc += texture2D(uColorBuffer, clamp(vUv0 - vel * 2.2, 0.01, 0.99)).rgb; w += 1.0;
        acc += texture2D(uColorBuffer, clamp(vUv0 - vel * 3.6, 0.01, 0.99)).rgb; w += 1.0;
        acc += texture2D(uColorBuffer, clamp(vUv0 - vel * 5.2, 0.01, 0.99)).rgb; w += 1.0;
        acc += texture2D(uColorBuffer, clamp(vUv0 + vel * 1.4, 0.01, 0.99)).rgb; w += 1.0;
        acc /= w;
        gl_FragColor = vec4(mix(base.rgb, acc, mask), base.a);
      }
    `;

    this.shader = ShaderUtils.createShader(device, {
      uniqueName: 'DrivingMotionBlurShader',
      attributes: { aPosition: SEMANTIC_POSITION },
      vertexGLSL: PostEffect.quadVertexShader,
      fragmentGLSL: fragment
    });
  }

  render(inputTarget: RenderTarget, outputTarget: RenderTarget | null, rect?: Vec4): void {
    const scope = this.device.scope;
    scope.resolve('uColorBuffer').setValue(inputTarget.colorBuffer);
    scope.resolve('uVelocity').setValue([this.velocityX, this.velocityY]);
    scope.resolve('uStrength').setValue(this.strength);
    this.drawQuad(outputTarget, this.shader, rect);
  }
}