import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Compass,
  Droplets,
  MessageSquarePlus,
  RotateCcw,
} from 'lucide-react';
import { CONCEPT_SHEETS, type CourseCode } from '../data/civilData';

interface ConceptLabProps {
  onDiscussConcept: (draft: {
    courseCode: CourseCode;
    title: string;
    equationSnippet?: string;
  }) => void;
}

type SimulatorTab = 'beam' | 'mohr' | 'channel';

export const ConceptLab: React.FC<ConceptLabProps> = ({ onDiscussConcept }) => {
  const [activeSim, setActiveSim] = useState<SimulatorTab>('beam');

  // 1. Beam Simulator State
  const [spanL, setSpanL] = useState(8);
  const [pointLoadP, setPointLoadP] = useState(24);
  const [loadPosRatio, setLoadPosRatio] = useState(0.5);
  const [udlW, setUdlW] = useState(6);

  // 2. Mohr's Circle State
  const [sigmaX, setSigmaX] = useState(70);
  const [sigmaY, setSigmaY] = useState(10);
  const [tauXY, setTauXY] = useState(40);

  // 3. Open-Channel Flow State
  const [channelWidth, setChannelWidth] = useState(4.0);
  const [flowDepth, setFlowDepth] = useState(1.2);
  const [bedSlope, setBedSlope] = useState(0.0025);
  const [manningN, setManningN] = useState(0.013);

  const beamCalc = useMemo(() => {
    const a = spanL * loadPosRatio;
    const b = spanL - a;
    const ra = (udlW * spanL) / 2 + (pointLoadP * b) / spanL;
    const rb = (udlW * spanL) / 2 + (pointLoadP * a) / spanL;

    const steps = 80;
    const points: { x: number; v: number; m: number }[] = [];
    let maxV = 0;
    let maxM = 0;

    for (let i = 0; i <= steps; i += 1) {
      const x = (i / steps) * spanL;
      const v = ra - udlW * x - (x > a ? pointLoadP : 0);
      const m = ra * x - 0.5 * udlW * x * x - (x > a ? pointLoadP * (x - a) : 0);
      if (Math.abs(v) > maxV) maxV = Math.abs(v);
      if (m > maxM) maxM = m;
      points.push({ x, v, m });
    }

    const vScale = Math.max(maxV, 1);
    const mScale = Math.max(maxM, 1);

    const vPath = points
      .map((pt, idx) => {
        const sx = 50 + (pt.x / spanL) * 500;
        const sy = 155 - (pt.v / vScale) * 42;
        return `${idx === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
      })
      .join(' ');

    const mPath = points
      .map((pt, idx) => {
        const sx = 50 + (pt.x / spanL) * 500;
        const sy = 250 + (pt.m / mScale) * 55;
        return `${idx === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
      })
      .join(' ');

    return { a, ra, rb, maxV, maxM, vPath, mPath };
  }, [spanL, pointLoadP, loadPosRatio, udlW]);

  const mohrCalc = useMemo(() => {
    const avg = (sigmaX + sigmaY) / 2;
    const halfDiff = (sigmaX - sigmaY) / 2;
    const radius = Math.sqrt(halfDiff * halfDiff + tauXY * tauXY);
    const sigma1 = avg + radius;
    const sigma2 = avg - radius;
    const twoThetaRad = Math.atan2(tauXY, halfDiff);
    const thetaDeg = (twoThetaRad * 180) / Math.PI / 2;

    const absMax = Math.max(Math.abs(sigma1), Math.abs(sigma2), radius, 30);
    const scale = 95 / absMax;
    const cx = 280 + avg * scale;
    const cy = 145;
    const rPx = radius * scale;
    const xPt = { x: 280 + sigmaX * scale, y: 145 - tauXY * scale };
    const yPt = { x: 280 + sigmaY * scale, y: 145 + tauXY * scale };

    return { avg, radius, sigma1, sigma2, thetaDeg, cx, cy, rPx, xPt, yPt, scale };
  }, [sigmaX, sigmaY, tauXY]);

  const channelCalc = useMemo(() => {
    const g = 9.81;
    const area = channelWidth * flowDepth;
    const perimeter = channelWidth + 2 * flowDepth;
    const rh = area / perimeter;
    const velocity = (1 / manningN) * Math.pow(rh, 2 / 3) * Math.sqrt(bedSlope);
    const discharge = area * velocity;
    const froude = velocity / Math.sqrt(g * flowDepth);
    const specificEnergy = flowDepth + (velocity * velocity) / (2 * g);
    const regime =
      Math.abs(froude - 1) < 0.04
        ? 'CRITICAL'
        : froude < 1
          ? 'SUBCRITICAL'
          : 'SUPERCRITICAL';
    return { area, perimeter, rh, velocity, discharge, froude, specificEnergy, regime };
  }, [channelWidth, flowDepth, bedSlope, manningN]);

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Header + Simulator Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
            University Course Concept Lab
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Manipulate loading, stress, and hydraulic variables in real time, then take any equation straight into a course discussion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setActiveSim('beam')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeSim === 'beam'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Beam SFD & BMD
          </button>
          <button
            type="button"
            onClick={() => setActiveSim('mohr')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeSim === 'mohr'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Mohr’s Circle
          </button>
          <button
            type="button"
            onClick={() => setActiveSim('channel')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeSim === 'channel'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            Manning’s Channel
          </button>
        </div>
      </div>

      {/* Two-Zone Interactive Sandbox */}
      {activeSim === 'beam' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Stage */}
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-mono font-semibold text-[#0284C7]">CE-201 · CE-301</span>
                <h2 className="text-lg font-semibold text-slate-900">
                  Simply Supported Beam — Shear V(x) & Bending Moment M(x)
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                L = {spanL.toFixed(1)} m
              </span>
            </div>

            <svg viewBox="0 0 600 330" className="w-full h-auto rounded-lg border border-slate-200 drafting-grid bg-slate-50/40">
              {/* UDL Region */}
              {udlW > 0 && (
                <rect x="50" y="34" width="500" height="20" fill="rgba(2,132,199,0.1)" stroke="#0284C7" strokeWidth="1.5" />
              )}
              <text x="300" y="28" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#0369A1">
                w = {udlW.toFixed(1)} kN/m
              </text>

              {/* Point Load P */}
              {pointLoadP > 0 && (
                <g>
                  <line
                    x1={50 + loadPosRatio * 500}
                    y1="14"
                    x2={50 + loadPosRatio * 500}
                    y2="52"
                    stroke="#D97706"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points={`${50 + loadPosRatio * 500},54 ${45 + loadPosRatio * 500},44 ${55 + loadPosRatio * 500},44`}
                    fill="#D97706"
                  />
                  <text
                    x={50 + loadPosRatio * 500}
                    y="11"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                    fill="#B45309"
                  >
                    P = {pointLoadP} kN (a={beamCalc.a.toFixed(1)}m)
                  </text>
                </g>
              )}

              {/* Beam Bar & Supports */}
              <rect x="50" y="54" width="500" height="10" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.8" />
              <polygon points="50,64 41,79 59,79" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.6" />
              <circle cx="550" cy="72" r="7" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.6" />
              <text x="50" y="93" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0F172A">
                RA={beamCalc.ra.toFixed(1)}kN
              </text>
              <text x="550" y="93" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0F172A">
                RB={beamCalc.rb.toFixed(1)}kN
              </text>

              {/* SFD Axis & Curve */}
              <line x1="50" y1="155" x2="550" y2="155" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 3" />
              <text x="14" y="159" fontSize="10" fontFamily="monospace" fill="#475569">
                V(x)
              </text>
              <path d={beamCalc.vPath} fill="none" stroke="#0284C7" strokeWidth="2.5" />

              {/* BMD Axis & Curve */}
              <line x1="50" y1="250" x2="550" y2="250" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 3" />
              <text x="14" y="254" fontSize="10" fontFamily="monospace" fill="#475569">
                M(x)
              </text>
              <path d={`${beamCalc.mPath} L 550 250 L 50 250 Z`} fill="rgba(5,150,105,0.12)" />
              <path d={beamCalc.mPath} fill="none" stroke="#059669" strokeWidth="2.5" />
              <text x="300" y="320" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#047857">
                M_max = {beamCalc.maxM.toFixed(1)} kN·m (Positive sagging plotted downward per structural convention)
              </text>
            </svg>
          </div>

          {/* Right Control & Concept Deck */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Load Parameters</h3>
                <button
                  type="button"
                  onClick={() => {
                    setSpanL(8);
                    setPointLoadP(24);
                    setLoadPosRatio(0.5);
                    setUdlW(6);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Span Length L</span>
                  <span className="font-mono font-medium tabular-nums">{spanL.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={14}
                  step={0.5}
                  value={spanL}
                  onChange={(e) => setSpanL(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Point Load P</span>
                  <span className="font-mono font-medium tabular-nums">{pointLoadP} kN</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={2}
                  value={pointLoadP}
                  onChange={(e) => setPointLoadP(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Load Position (a / L)</span>
                  <span className="font-mono font-medium tabular-nums">{loadPosRatio.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={loadPosRatio}
                  onChange={(e) => setLoadPosRatio(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Distributed Load w</span>
                  <span className="font-mono font-medium tabular-nums">{udlW} kN/m</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={1}
                  value={udlW}
                  onChange={(e) => setUdlW(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Reaction RA</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {beamCalc.ra.toFixed(2)} kN
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Reaction RB</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {beamCalc.rb.toFixed(2)} kN
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Peak Shear |V|</div>
                  <div className="font-mono font-semibold text-[#0284C7] tabular-nums mt-0.5">
                    {beamCalc.maxV.toFixed(2)} kN
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Peak Moment M</div>
                  <div className="font-mono font-semibold text-[#059669] tabular-nums mt-0.5">
                    {beamCalc.maxM.toFixed(2)} kN·m
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onDiscussConcept({
                  courseCode: 'CE-201',
                  title: `Shear & moment check: L=${spanL}m, P=${pointLoadP}kN at ${beamCalc.a.toFixed(1)}m, w=${udlW}kN/m`,
                  equationSnippet: `RA = ${beamCalc.ra.toFixed(2)} kN, RB = ${beamCalc.rb.toFixed(2)} kN, M_max = ${beamCalc.maxM.toFixed(2)} kN·m`,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Discuss This Load Case in Forum
            </button>
          </div>
        </div>
      )}

      {activeSim === 'mohr' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-mono font-semibold text-[#0284C7]">CE-201 · CE-340</span>
                <h2 className="text-lg font-semibold text-slate-900">
                  2D Mohr’s Circle — Principal Stresses & Maximum Shear
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                2·theta_p = {(mohrCalc.thetaDeg * 2).toFixed(1)}°
              </span>
            </div>

            <svg viewBox="0 0 560 290" className="w-full h-auto rounded-lg border border-slate-200 drafting-grid bg-slate-50/40">
              {/* Coordinate Axes */}
              <line x1="20" y1="145" x2="540" y2="145" stroke="#64748B" strokeWidth="1.2" />
              <line x1="280" y1="15" x2="280" y2="275" stroke="#64748B" strokeWidth="1.2" />
              <text x="530" y="138" textAnchor="end" fontSize="11" fontFamily="monospace" fill="#475569">
                +sigma (MPa)
              </text>
              <text x="288" y="26" fontSize="11" fontFamily="monospace" fill="#475569">
                tau (CW +)
              </text>

              {/* Circle */}
              <circle
                cx={mohrCalc.cx}
                cy={mohrCalc.cy}
                r={Math.max(mohrCalc.rPx, 2)}
                fill="rgba(2,132,199,0.08)"
                stroke="#0284C7"
                strokeWidth="2.5"
              />

              {/* Diameter Line X-Y */}
              <line
                x1={mohrCalc.xPt.x}
                y1={mohrCalc.xPt.y}
                x2={mohrCalc.yPt.x}
                y2={mohrCalc.yPt.y}
                stroke="#D97706"
                strokeWidth="2"
              />
              <circle cx={mohrCalc.cx} cy={mohrCalc.cy} r="4" fill="#0F172A" />
              <circle cx={mohrCalc.xPt.x} cy={mohrCalc.xPt.y} r="4.5" fill="#D97706" />
              <circle cx={mohrCalc.yPt.x} cy={mohrCalc.yPt.y} r="4.5" fill="#D97706" />

              {/* Principal points */}
              <circle cx={280 + mohrCalc.sigma1 * mohrCalc.scale} cy={145} r="4.5" fill="#059669" />
              <circle cx={280 + mohrCalc.sigma2 * mohrCalc.scale} cy={145} r="4.5" fill="#059669" />

              <text x={mohrCalc.xPt.x + 8} y={mohrCalc.xPt.y - 6} fontSize="10" fontFamily="monospace" fill="#B45309">
                X({sigmaX}, {-tauXY})
              </text>
              <text x={280 + mohrCalc.sigma1 * mohrCalc.scale + 6} y={136} fontSize="10" fontFamily="monospace" fontWeight="bold" fill="#047857">
                sigma1={mohrCalc.sigma1.toFixed(1)}
              </text>
              <text x={280 + mohrCalc.sigma2 * mohrCalc.scale - 6} y={162} textAnchor="end" fontSize="10" fontFamily="monospace" fontWeight="bold" fill="#047857">
                sigma2={mohrCalc.sigma2.toFixed(1)}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Stress State Inputs</h3>
                <button
                  type="button"
                  onClick={() => {
                    setSigmaX(70);
                    setSigmaY(10);
                    setTauXY(40);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Normal Stress sigma_x</span>
                  <span className="font-mono font-medium tabular-nums">{sigmaX} MPa</span>
                </div>
                <input
                  type="range"
                  min={-80}
                  max={120}
                  step={5}
                  value={sigmaX}
                  onChange={(e) => setSigmaX(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Normal Stress sigma_y</span>
                  <span className="font-mono font-medium tabular-nums">{sigmaY} MPa</span>
                </div>
                <input
                  type="range"
                  min={-80}
                  max={120}
                  step={5}
                  value={sigmaY}
                  onChange={(e) => setSigmaY(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Shear Stress tau_xy</span>
                  <span className="font-mono font-medium tabular-nums">{tauXY} MPa</span>
                </div>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  step={5}
                  value={tauXY}
                  onChange={(e) => setTauXY(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Center sigma_avg</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {mohrCalc.avg.toFixed(1)} MPa
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Max Shear tau_max</div>
                  <div className="font-mono font-semibold text-[#0284C7] tabular-nums mt-0.5">
                    {mohrCalc.radius.toFixed(1)} MPa
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Principal sigma_1</div>
                  <div className="font-mono font-semibold text-[#059669] tabular-nums mt-0.5">
                    {mohrCalc.sigma1.toFixed(1)} MPa
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Principal sigma_2</div>
                  <div className="font-mono font-semibold text-[#059669] tabular-nums mt-0.5">
                    {mohrCalc.sigma2.toFixed(1)} MPa
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onDiscussConcept({
                  courseCode: 'CE-201',
                  title: `Mohr's circle rotation question for sigma_x=${sigmaX}, sigma_y=${sigmaY}, tau_xy=${tauXY} MPa`,
                  equationSnippet: `sigma_1 = ${mohrCalc.sigma1.toFixed(1)} MPa, tau_max = ${mohrCalc.radius.toFixed(1)} MPa, theta_p = ${mohrCalc.thetaDeg.toFixed(1)}°`,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Discuss Stress State in Forum
            </button>
          </div>
        </div>
      )}

      {activeSim === 'channel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <span className="text-xs font-mono font-semibold text-[#0284C7]">CE-320 · Hydraulics</span>
                <h2 className="text-lg font-semibold text-slate-900">
                  Rectangular Open-Channel Cross-Section & Flow Regime
                </h2>
              </div>
              <span
                className={`text-xs font-mono font-semibold px-2.5 py-1 rounded border ${
                  channelCalc.regime === 'SUBCRITICAL'
                    ? 'border-[#0284C7]/30 bg-[#0284C7]/10 text-[#0369A1]'
                    : channelCalc.regime === 'SUPERCRITICAL'
                      ? 'border-[#D97706]/40 bg-[#D97706]/10 text-[#B45309]'
                      : 'border-[#059669]/30 bg-[#059669]/10 text-[#047857]'
                }`}
              >
                {channelCalc.regime} (Fr = {channelCalc.froude.toFixed(2)})
              </span>
            </div>

            <svg viewBox="0 0 560 280" className="w-full h-auto rounded-lg border border-slate-200 drafting-grid bg-slate-50/40">
              {/* Channel Concrete Walls */}
              {(() => {
                const drawW = 140 + (channelWidth / 10) * 240;
                const xLeft = (560 - drawW) / 2;
                const bankHeight = 165;
                const yBottom = 225;
                const yTop = yBottom - bankHeight;
                const waterH = Math.min(bankHeight - 10, (flowDepth / 4) * (bankHeight - 15));
                const yWater = yBottom - waterH;

                return (
                  <g>
                    {/* Water fill */}
                    <rect
                      x={xLeft}
                      y={yWater}
                      width={drawW}
                      height={waterH}
                      fill="rgba(14,165,233,0.22)"
                    />
                    <line
                      x1={xLeft}
                      y1={yWater}
                      x2={xLeft + drawW}
                      y2={yWater}
                      stroke="#0284C7"
                      strokeWidth="2.5"
                    />
                    {/* Free surface triangle */}
                    <polygon
                      points={`${xLeft + drawW / 2 - 7},${yWater - 10} ${xLeft + drawW / 2 + 7},${yWater - 10} ${xLeft + drawW / 2},${yWater}`}
                      fill="#0284C7"
                    />
                    {/* Concrete U-channel */}
                    <polyline
                      points={`${xLeft - 18},${yTop} ${xLeft},${yTop} ${xLeft},${yBottom} ${xLeft + drawW},${yBottom} ${xLeft + drawW},${yTop} ${xLeft + drawW + 18},${yTop}`}
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="4"
                    />
                    {/* Dimension annotations */}
                    <text x="280" y={yBottom + 24} textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#0F172A">
                      Channel Width b = {channelWidth.toFixed(1)} m
                    </text>
                    <text x={xLeft + drawW + 14} y={(yWater + yBottom) / 2 + 4} fontSize="11" fontFamily="monospace" fill="#0369A1">
                      y = {flowDepth.toFixed(2)} m
                    </text>
                    <text x="280" y={yWater + waterH / 2 + 4} textAnchor="middle" fontSize="13" fontFamily="monospace" fontWeight="bold" fill="#0369A1">
                      Q = {channelCalc.discharge.toFixed(2)} m³/s   ·   V = {channelCalc.velocity.toFixed(2)} m/s
                    </text>
                  </g>
                );
              })()}
            </svg>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">Channel Geometry & Roughness</h3>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Channel Width b</span>
                  <span className="font-mono font-medium tabular-nums">{channelWidth.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={channelWidth}
                  onChange={(e) => setChannelWidth(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Flow Depth y</span>
                  <span className="font-mono font-medium tabular-nums">{flowDepth.toFixed(2)} m</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={4.0}
                  step={0.1}
                  value={flowDepth}
                  onChange={(e) => setFlowDepth(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Bed Slope S0</span>
                  <span className="font-mono font-medium tabular-nums">{bedSlope.toFixed(4)}</span>
                </div>
                <input
                  type="range"
                  min={0.0005}
                  max={0.02}
                  step={0.0005}
                  value={bedSlope}
                  onChange={(e) => setBedSlope(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </label>

              <div>
                <div className="text-xs text-slate-600 mb-1.5">Lining Roughness (Manning’s n)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { n: 0.013, label: 'Concrete' },
                    { n: 0.025, label: 'Earth' },
                    { n: 0.035, label: 'Riprap' },
                  ].map((opt) => (
                    <button
                      key={opt.n}
                      type="button"
                      onClick={() => setManningN(opt.n)}
                      className={`px-2 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                        manningN === opt.n
                          ? 'bg-[#0284C7] text-white border-[#0284C7]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Hydraulic Radius Rh</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {channelCalc.rh.toFixed(3)} m
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Specific Energy E</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {channelCalc.specificEnergy.toFixed(3)} m
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onDiscussConcept({
                  courseCode: 'CE-320',
                  title: `Open-channel Manning flow regime (${channelCalc.regime}, Fr=${channelCalc.froude.toFixed(2)})`,
                  equationSnippet: `b=${channelWidth}m, y=${flowDepth}m, n=${manningN}, S0=${bedSlope} -> Q=${channelCalc.discharge.toFixed(2)} m^3/s`,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Discuss Flow Case in Forum
            </button>
          </div>
        </div>
      )}

      {/* University Course Concept Reference Sheets */}
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#0284C7]" />
          <h2 className="text-xl font-semibold text-slate-900">
            Core University Course Concept Sheets
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CONCEPT_SHEETS.map((sheet) => (
            <article
              key={sheet.id}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                {sheet.imageUrl && (
                  <div className="h-48 bg-slate-50 border-b border-slate-200 overflow-hidden">
                    <img
                      src={sheet.imageUrl}
                      alt={sheet.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 space-y-4">
                  <div>
                    <span className="text-xs font-mono font-semibold text-[#0284C7]">
                      {sheet.courseCode}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900 mt-0.5">
                      {sheet.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {sheet.summary}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 divide-y divide-slate-200 bg-slate-50/70">
                    {sheet.formulas.map((f) => (
                      <div
                        key={f.label}
                        className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-slate-600 font-medium">{f.label}</span>
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-semibold text-slate-900">
                            {f.expression}
                          </code>
                          <span className="text-slate-400 font-mono">[{f.units}]</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg bg-amber-50/80 border border-amber-200/80 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed">
                    <span className="font-semibold">Exam Pitfall: </span>
                    {sheet.commonPitfall}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/50 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onDiscussConcept({
                      courseCode: sheet.courseCode,
                      title: `Question on ${sheet.title}`,
                      equationSnippet: sheet.formulas[0]?.expression,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1]"
                >
                  Discuss this concept in {sheet.courseCode}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
