import React, { useEffect, useRef } from 'react';

interface CursorGlowProps {
  size?: number;        // 光晕大小 (px)
  opacity?: number;     // 透明度 (0-1)
  blur?: number;        // 模糊度 (px)
  color?: string;       // 光晕颜色
  speed?: number;       // 跟随速度 (0-1，越小越有延迟感)
}

const CursorGlow: React.FC<CursorGlowProps> = ({
  size = 800,
  opacity = 0.15,
  blur = 100,
  color = '#1d4ed8', // 深蓝色
  speed = 0.08,      // 0.08 提供了非常丝滑的果冻延迟感
}) => {
  const glowRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // 1. 只有在非触摸设备上才启用跟随，触摸设备则固定在中心
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    
    if (isTouchDevice) {
      // 触摸设备：固定在屏幕中心
      currentPos.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentPos.current.x - size / 2}px, ${currentPos.current.y - size / 2}px, 0)`;
      }
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    // 2. 使用 requestAnimationFrame 实现平滑插值 (Lerp)
    let animationFrameId: number;
    
    const animate = () => {
      // 核心算法：当前位置 = 当前位置 + (目标位置 - 当前位置) * 速度因子
      currentPos.current.x += (mousePos.current.x - currentPos.current.x) * speed;
      currentPos.current.y += (mousePos.current.y - currentPos.current.y) * speed;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentPos.current.x - size / 2}px, ${currentPos.current.y - size / 2}px, 0)`;
      }
      
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [size, speed]);

  return (
    <>
      {/* 1. SVG 噪声滤镜定义 (隐藏) */}
      <svg style={{ display: 'none' }}>
        <filter id="grainyNoise">
          <feTurbulence 
            type="fractalNoise" 
            baseFrequency="0.65" 
            numOctaves="3" 
            stitchTiles="stitch" 
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="0.3" />
            <feFuncG type="linear" slope="0.3" />
            <feFuncB type="linear" slope="0.3" />
          </feComponentTransfer>
        </filter>
      </svg>

      {/* 2. 背景容器 */}
      <div className="fixed inset-0 z-[-1] overflow-hidden bg-[#030303] pointer-events-none">
        
        {/* 3. 噪声层 (全屏覆盖，提供电影质感) */}
        <div 
          className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
          style={{ filter: 'url(#grainyNoise)' }}
        />

        {/* 4. 动态光晕层 */}
        <div
          ref={glowRef}
          className="absolute will-change-transform"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
            filter: `blur(${blur}px)`,
            opacity: opacity,
          }}
        />
      </div>
    </>
  );
};

export default CursorGlow;
