"use client";

import { useContext, useMemo, useState, createContext } from "react";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { useAspect, useTexture } from "@react-three/drei";
import { Tomorrow } from "next/font/google";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { bloom } from "three/examples/jsm/tsl/display/BloomNode.js";
import {
  abs,
  blendScreen,
  float,
  Fn,
  max,
  mod,
  oneMinus,
  pass,
  select,
  smoothstep,
  sub,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import * as THREE from "three/webgpu";

extend(THREE);

const tomorrow = Tomorrow({ weight: "600", subsets: ["latin"] });

const FALLBACK_IMAGE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

const LoadingContext = createContext({
  isLoading: true,
  setIsLoading: () => { },
});

const sdCross = Fn(([p_immutable, b_immutable, r_immutable]) => {
  const r = float(r_immutable).toVar();
  const b = vec2(b_immutable).toVar();
  const p = vec2(p_immutable).toVar();
  p.assign(abs(p));
  p.assign(select(p.y.greaterThan(p.x), p.yx, p.xy));
  const q = vec2(p.sub(b)).toVar();
  const k = float(max(q.y, q.x)).toVar();
  const w = vec2(
    select(k.greaterThan(0.0), q, vec2(b.y.sub(p.x), k.negate())),
  ).toVar();
  const d = float(max(w, 0.0).length()).toVar();

  return select(k.greaterThan(0.0), d, d.negate()).add(r);
});

function Scene({
  textureSrc,
  depthSrc,
  planeWidth,
  planeHeight,
  distortionStrength,
  baseDim,
  tiling,
  crossWidth,
  crossThickness,
  crossRadius,
  scanTarget,
  scanDuration,
  maskColor,
}) {
  const { setIsLoading } = useContext(LoadingContext);

  const [rawMap, depthMap] = useTexture(
    [textureSrc || FALLBACK_IMAGE, depthSrc || FALLBACK_IMAGE],
    () => {
      setIsLoading(false);
      rawMap.colorSpace = THREE.SRGBColorSpace;
    },
  );

  const { material, uniforms } = useMemo(() => {
    const uPointer = uniform(new THREE.Vector2(0));
    const uProgress = uniform(0);

    const tDepthMap = texture(depthMap);

    const tMap = texture(
      rawMap,
      uv().add(tDepthMap.r.mul(uPointer).mul(distortionStrength)),
    ).mul(baseDim);

    const aspect = float(planeWidth).div(planeHeight);
    const tUv = vec2(uv().x.mul(aspect), uv().y);

    const tilingVec = vec2(tiling);
    const tiledUv = mod(tUv.mul(tilingVec), 2.0).sub(1.0);

    const dist = sdCross(
      tiledUv,
      vec2(crossWidth, crossThickness),
      crossRadius,
    );
    const cross = vec3(smoothstep(0.0, 0.02, dist));

    const depth = oneMinus(tDepthMap);
    const flow = sub(1, smoothstep(0, 0.02, abs(depth.sub(uProgress))));

    const mask = oneMinus(cross)
      .mul(flow)
      .mul(vec3(maskColor[0], maskColor[1], maskColor[2]));

    const final = blendScreen(tMap, mask);

    const mat = new THREE.MeshBasicNodeMaterial({ colorNode: final });

    return { material: mat, uniforms: { uPointer, uProgress } };

  }, [
    rawMap,
    depthMap,
    distortionStrength,
    baseDim,
    planeWidth,
    planeHeight,
    tiling,
    crossWidth,
    crossThickness,
    crossRadius,
  ]);

  const [w, h] = useAspect(planeWidth, planeHeight);

  useGSAP(() => {
    gsap.to(uniforms.uProgress, {
      value: scanTarget,
      repeat: -1,
      duration: scanDuration,
      ease: "power1.out",
    });

  }, [uniforms.uProgress, scanTarget, scanDuration]);

  useFrame(({ pointer }) => {
    uniforms.uPointer.value = pointer;
  });

  return (
    <mesh scale={[w, h, 1]} material={material}>
      <planeGeometry />
    </mesh>
  );
}

function PostProcessingEffect({ strength, threshold, radius }) {
  const { gl, scene, camera } = useThree();

  const render = useMemo(() => {
    const postProcessing = new THREE.PostProcessing(gl);
    const scenePass = pass(scene, camera);
    const scenePassColor = scenePass.getTextureNode("output");
    const bloomPass = bloom(scenePassColor, strength, radius, threshold);
    const final = scenePassColor.add(bloomPass);
    postProcessing.outputNode = final;
    return postProcessing;

  }, [camera, gl, scene, strength, threshold, radius]);

  useFrame(() => {
    render.renderAsync();
  }, 1);

  return null;
}

function WebGPUCanvas({ children }) {
  return (
    <Canvas
      flat
      gl={async (canvasProps) => {
        const renderer = new THREE.WebGPURenderer(canvasProps);
        await renderer.init();
        return renderer;
      }}
    >
      {children}
    </Canvas>
  );
}

export default function LatticeDepthReveal({
  textureSrc = "https://raw.githubusercontent.com/shuaibxafnan/vintage-collectibles/refs/heads/main/dungeon.png",
  depthSrc = "https://raw.githubusercontent.com/shuaibxafnan/vintage-collectibles/refs/heads/main/dungeon-depth.png",
  planeWidth = 1226,
  planeHeight = 650,
  distortionStrength = 0.01,
  baseDim = 0.5,
  tiling = 50,
  crossWidth = 0.3,
  crossThickness = 0.02,
  crossRadius = 0,
  scanTarget = 0.9,
  scanDuration = 3,
  maskColor = [10, 10, 10],
  bloomStrength = 0.3,
  bloomThreshold = 1,
  bloomRadius = 0.5,
  bgColor = "#000",
  loaderBgColor = "#000000",
  loaderDotColor = "#ffffff",
  title = "Depths Below",
  titleSizeClassName = "text-5xl md:text-7xl xl:text-8xl 2xl:text-9xl",
  subtitleLines = [
    "A scan of light moves through stone and shadow,",
    "revealing the structure hidden beneath the surface.",
  ],
  titleTextColor = "#fff",
  descTextColor = "#fff",
  className = "",
}) {
  const [isLoading, setIsLoading] = useState(true);

  useGSAP(() => {
    if (!isLoading) {
      gsap
        .timeline()
        .to("[data-loader]", { opacity: 0 })
        .from("[data-title]", {
          yPercent: -100,
          stagger: { each: 0.15 },
          ease: "power1.out",
        })
        .from("[data-desc]", {
          opacity: 0,
          yPercent: 100,
        });
    }

  }, [isLoading]);

  return (
    <LoadingContext.Provider value={{ isLoading, setIsLoading }}>
      <div className={`h-svh relative ${className}`} style={{ backgroundColor: bgColor }}>
        <div
          data-loader
          className="h-svh fixed z-[90] pointer-events-none w-full flex justify-center items-center"
          style={{ backgroundColor: loaderBgColor }}
        >
          <div
            className="h-8 w-8 animate-spin rounded-full border-2"
            style={{
              borderColor: loaderDotColor,
              borderTopColor: "transparent",
            }}
          />
        </div>

        <div className="h-svh">
          <div className="h-svh absolute z-[60] pointer-events-none flex w-full flex-col items-start justify-end px-6 pb-10 md:px-12 md:pb-16">
            <div
              className={`${titleSizeClassName} ${tomorrow.className} uppercase leading-[1.05]`}
              style={{ color: titleTextColor }}
            >
              <div className="flex flex-wrap gap-x-4 overflow-hidden lg:gap-x-6">
                {title.split(" ").map((word, index) => (
                  <div data-title key={index}>
                    {word}
                  </div>
                ))}
              </div>
            </div>

            <div
              className="mt-4 max-w-md overflow-hidden text-left text-sm opacity-80 md:text-base"
              style={{ color: descTextColor }}
            >
              <div data-desc>
                {subtitleLines.map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </div>
            </div>
          </div>

          <WebGPUCanvas>
            <PostProcessingEffect
              strength={bloomStrength}
              threshold={bloomThreshold}
              radius={bloomRadius}
            />
            <Scene
              textureSrc={textureSrc}
              depthSrc={depthSrc}
              planeWidth={planeWidth}
              planeHeight={planeHeight}
              distortionStrength={distortionStrength}
              baseDim={baseDim}
              tiling={tiling}
              crossWidth={crossWidth}
              crossThickness={crossThickness}
              crossRadius={crossRadius}
              scanTarget={scanTarget}
              scanDuration={scanDuration}
              maskColor={maskColor}
            />
          </WebGPUCanvas>
        </div>
      </div>
    </LoadingContext.Provider>
  );
}