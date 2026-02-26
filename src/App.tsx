import React, { useEffect, useRef, useState } from 'react';
import { RobotThreeScene, DisplayMode } from './threeScene';
import { ROBOT_PARTS_DATA, RobotPartInfo } from './robotData';
import { Cpu, Zap, Activity, Shield, Info, Play, Pause, Layers, Share2, Thermometer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<RobotThreeScene | null>(null);
  const [selectedPart, setSelectedPart] = useState<RobotPartInfo>(ROBOT_PARTS_DATA['Chest_MainController']);
  const [mode, setMode] = useState<DisplayMode>('structural');
  const [isAutoTour, setIsAutoTour] = useState(false);
  const tourIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (containerRef.current && !sceneRef.current) {
      sceneRef.current = new RobotThreeScene(containerRef.current, (partId) => {
        if (ROBOT_PARTS_DATA[partId]) {
          setSelectedPart(ROBOT_PARTS_DATA[partId]);
        }
      });
    }

    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setMode(mode, ROBOT_PARTS_DATA);
  }, [mode]);

  useEffect(() => {
    if (isAutoTour) {
      const partIds = Object.keys(ROBOT_PARTS_DATA);
      let currentIndex = 0;
      
      tourIntervalRef.current = setInterval(() => {
        currentIndex = (currentIndex + 1) % partIds.length;
        const nextPartId = partIds[currentIndex];
        sceneRef.current?.triggerPartAction(nextPartId);
      }, 8000);
    } else {
      if (tourIntervalRef.current) clearInterval(tourIntervalRef.current);
    }

    return () => {
      if (tourIntervalRef.current) clearInterval(tourIntervalRef.current);
    };
  }, [isAutoTour]);

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0b0f1a] text-white font-sans overflow-hidden">
      {/* Top Header */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-black/20 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center border border-cyan-500/50">
            <Cpu className="text-cyan-400 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight uppercase">Unitree G1 人形智能体</h1>
            <div className="flex gap-2 mt-0.5">
              <span className="text-[10px] px-1.5 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded uppercase font-mono">下一代 AI</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded uppercase font-mono">全方位感知</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6 text-xs font-mono text-white/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            系统在线
          </div>
          <div>延迟: 12ms</div>
          <div>运行时间: 1240:12:05</div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        {/* Left: 3D Scene */}
        <div className="w-[70%] h-full relative" ref={containerRef}>
          {/* Overlay UI elements on 3D scene */}
          <div className="absolute top-6 left-6 pointer-events-none">
            <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-xl">
              <div className="text-[10px] text-white/40 uppercase tracking-widest mb-2 font-bold">视口状态</div>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-cyan-500" 
                      animate={{ width: ["20%", "80%", "40%"] }} 
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                  </div>
                  <span className="text-[10px] font-mono">渲染负载</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-500" 
                      animate={{ width: ["60%", "30%", "90%"] }} 
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                  </div>
                  <span className="text-[10px] font-mono">数据同步</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Info Panel */}
        <aside className="w-[30%] h-full border-l border-white/10 bg-black/40 backdrop-blur-xl p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPart.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              <div>
                <div className="text-cyan-400 text-xs font-mono mb-2 tracking-widest uppercase">组件详情</div>
                <h2 className="text-3xl font-bold">{selectedPart.name}</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                  <div className="flex items-center gap-2 text-white/40 text-[10px] uppercase mb-1">
                    <Zap className="w-3 h-3" /> 功耗状态
                  </div>
                  <div className="text-xl font-mono font-bold">{selectedPart.power}</div>
                </div>
                <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                  <div className="flex items-center gap-2 text-white/40 text-[10px] uppercase mb-1">
                    <Activity className="w-3 h-3" /> 数据流向
                  </div>
                  <div className="text-[11px] leading-tight font-medium">{selectedPart.dataFlow}</div>
                </div>
              </div>

              <section>
                <div className="flex items-center gap-2 text-white/40 text-xs uppercase mb-4 tracking-widest font-bold">
                  <Layers className="w-4 h-4" /> 硬件架构
                </div>
                <ul className="space-y-2">
                  {selectedPart.hardware.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm group">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 group-hover:scale-150 transition-transform" />
                      <span className="text-white/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <div className="flex items-center gap-2 text-white/40 text-xs uppercase mb-4 tracking-widest font-bold">
                  <Shield className="w-4 h-4" /> 软件栈
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedPart.software.map((item, i) => (
                    <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[11px] text-white/60">
                      {item}
                    </span>
                  ))}
                </div>
              </section>

              <div className="pt-8 border-t border-white/10">
                <div className="flex items-center gap-3 p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-xl">
                  <Info className="text-cyan-400 w-5 h-5 flex-shrink-0" />
                  <p className="text-xs text-cyan-400/80 leading-relaxed">
                    所有组件均通过极端环境认证（-40°C 至 +85°C），并具备工业级安全加密。
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </aside>
      </main>

      {/* Bottom Controls */}
      <footer className="h-24 border-t border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between px-8 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsAutoTour(!isAutoTour)}
            className={cn(
              "flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all",
              isAutoTour 
                ? "bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)]" 
                : "bg-white/5 border border-white/10 hover:bg-white/10"
            )}
          >
            {isAutoTour ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isAutoTour ? "暂停巡展" : "开启自动巡展"}
          </button>
          <div className="text-[10px] font-mono text-white/30 max-w-[150px]">
            {isAutoTour ? "系统当前处于自主巡检模式。" : "手动控制已开启。选择部件进行检查。"}
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
          <ModeButton 
            active={mode === 'structural'} 
            onClick={() => setMode('structural')}
            icon={<Layers className="w-4 h-4" />}
            label="结构模式"
          />
          <ModeButton 
            active={mode === 'computing'} 
            onClick={() => setMode('computing')}
            icon={<Share2 className="w-4 h-4" />}
            label="算力流动"
          />
          <ModeButton 
            active={mode === 'heatmap'} 
            onClick={() => setMode('heatmap')}
            icon={<Thermometer className="w-4 h-4" />}
            label="功耗热力图"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[10px] text-white/40 uppercase font-bold">总功耗</div>
            <div className="text-xl font-mono text-emerald-400 font-bold">2.44 kW</div>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-emerald-500/30 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border border-emerald-500 animate-ping opacity-20" />
            <Activity className="text-emerald-500 w-5 h-5 absolute" />
          </div>
        </div>
      </footer>
    </div>
  );
}

function ModeButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all",
        active 
          ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.3)]" 
          : "text-white/50 hover:text-white hover:bg-white/5"
      )}
    >
      {icon}
      {label.toUpperCase()}
    </button>
  );
}
