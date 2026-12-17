"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import India from "@svg-maps/india";
import { states as publishedStates } from "@/lib/content/site";
import type { Project } from "@/lib/types";

type MapLocation = { id: string; name: string; path: string };

const india = India as unknown as { locations: MapLocation[] };

const stateIds: Record<string, string> = {
  Maharashtra: "mh",
  Goa: "ga",
  Karnataka: "ka",
  "Madhya Pradesh": "mp",
  "Uttar Pradesh": "up",
};

const stateOrder = ["Maharashtra", "Goa", "Karnataka", "Madhya Pradesh", "Uttar Pradesh"];

const stateCentroids: Record<string, { lat: number; lng: number; labelLat: number; labelLng: number; code: string }> = {
  Maharashtra: { lat: 19.3, lng: 75.4, labelLat: 20.1, labelLng: 76.4, code: "MH" },
  Goa: { lat: 15.35, lng: 74.05, labelLat: 15.35, labelLng: 73.15, code: "GA" },
  Karnataka: { lat: 15.2, lng: 75.2, labelLat: 16.1, labelLng: 76.3, code: "KA" },
  "Madhya Pradesh": { lat: 23.3, lng: 78.2, labelLat: 24.4, labelLng: 79.2, code: "MP" },
  "Uttar Pradesh": { lat: 26.8, lng: 80.6, labelLat: 27.9, labelLng: 80.2, code: "UP" },
};

const projectX = (lng: number) => 21.0 * lng - 1432.5;
const projectY = (lat: number) => 834.5 - 20.9 * lat;

const hq = { lat: 19.0206, lng: 73.0387 };

const stateOf = (project: Project) =>
  stateOrder.find((name) => project.state.includes(name)) ?? stateOrder[0];

export function Presence({ projects }: { projects: Project[] }) {
  const [state, setState] = useState("Maharashtra");
  const [hovered, setHovered] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const meta = useMemo(
    () => new Map(publishedStates.map((item) => [item.name, item])),
    [],
  );

  const selectedProjects = projects.filter((project) => project.state.includes(state));

  const countFor = (name: string) => {
    const actual = projects.filter((project) => project.state.includes(name)).length;
    return actual > 0 ? actual : (meta.get(name)?.count ?? 0);
  };

  return (
    <section id="presence" className="relative border-b border-edge bg-carbon py-[clamp(4.5rem,8vw,8rem)]">
      <div className="exp-edge">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-edge pb-5">
          <div>
            <p className="exp-kicker mb-5">07 / Presence</p>
            <h2 className="exp-display text-[clamp(2.2rem,6vw,5.4rem)] leading-[0.88]">
              Built across
              <br />
              <span className="exp-serif text-glow">five states.</span>
            </h2>
          </div>
          <p className="max-w-[24rem] text-[13.5px] leading-[1.7] text-fog">
            From the Konkan coast to the Kanpur–Lucknow pipeline: works executed and maintained
            across Maharashtra, Goa, Karnataka, Madhya Pradesh and Uttar Pradesh.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div>
            <div className="relative overflow-hidden border border-edge bg-panel/40 p-2 sm:p-4">
              <div className="pointer-events-none absolute inset-0 exp-grid-lines opacity-20" aria-hidden />
              <svg
                viewBox="0 0 612 696"
                role="img"
                aria-label="Map of India showing SIG-TEL works across five states"
                className="exp-map relative mx-auto block h-auto w-full max-h-[560px]"
              >
                {india.locations.map((location) => {
                  const isWorkState = Object.prototype.hasOwnProperty.call(stateIds, location.name);
                  const isSelected = state === location.name;
                  const isHover = hovered === location.name;
                  return (
                    <path
                      key={location.id}
                      d={location.path}
                      className={isWorkState ? "exp-map--state" : undefined}
                      aria-hidden
                      onMouseEnter={() => setHovered(location.name)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => {
                        if (isWorkState) setState(location.name);
                      }}
                      fill={
                        isSelected
                          ? "rgba(124,255,178,0.1)"
                          : isWorkState
                            ? "rgba(124,255,178,0.035)"
                            : isHover
                              ? "rgba(237,233,224,0.04)"
                              : "rgba(237,233,224,0.018)"
                      }
                      stroke={
                        isSelected
                          ? "rgba(124,255,178,0.75)"
                          : isWorkState
                            ? "rgba(124,255,178,0.28)"
                            : "rgba(237,233,224,0.13)"
                      }
                      strokeWidth={isSelected ? 1.2 : 0.6}
                    />
                  );
                })}

                {/* arcs from head office */}
                <g aria-hidden fill="none">
                  {stateOrder.map((name, i) => {
                    if (name === "Maharashtra") return null;
                    const c = stateCentroids[name];
                    const x1 = projectX(hq.lng);
                    const y1 = projectY(hq.lat);
                    const x2 = projectX(c.lng);
                    const y2 = projectY(c.lat);
                    const mx = (x1 + x2) / 2 + (i % 2 === 0 ? 40 : -40);
                    const my = (y1 + y2) / 2 - 30;
                    return (
                      <path
                        key={name}
                        d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`}
                        stroke={state === name ? "rgba(124,255,178,0.7)" : "rgba(124,255,178,0.28)"}
                        strokeWidth="1.2"
                        strokeDasharray="3 7"
                      >
                        <animate
                          attributeName="stroke-dashoffset"
                          values="0;-60"
                          dur={`${6 + i}s`}
                          repeatCount="indefinite"
                        />
                      </path>
                    );
                  })}
                </g>

                {/* project markers */}
                <g aria-hidden>
                  {projects.map((project) => {
                    const x = projectX(project.lng);
                    const y = projectY(project.lat);
                    const inState = project.state.includes(state);
                    const color = project.division === "signalling" ? "#ff5c4d" : "#7cffb2";
                    return (
                      <g
                        key={project.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`${project.shortTitle}, ${project.location}`}
                        onMouseEnter={() => setActiveProject(project)}
                        onMouseLeave={() => setActiveProject(null)}
                        onFocus={() => setActiveProject(project)}
                        onBlur={() => setActiveProject(null)}
                        onClick={() => setState(stateOf(project))}
                        className="cursor-pointer outline-none"
                      >
                        <circle cx={x} cy={y} r="10" fill="transparent" />
                        {inState ? (
                          <circle cx={x} cy={y} r="8" fill="none" stroke={color} strokeWidth="0.8" opacity="0.5">
                            <animate attributeName="r" values="5;12" dur="2.6s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.6;0" dur="2.6s" repeatCount="indefinite" />
                          </circle>
                        ) : null}
                        <circle cx={x} cy={y} r={inState ? 3 : 2} fill={color} opacity={inState ? 1 : 0.45} />
                      </g>
                    );
                  })}
                </g>

                {/* head office */}
                <g aria-hidden>
                  <circle cx={projectX(hq.lng)} cy={projectY(hq.lat)} r="16" fill="rgba(124,255,178,0.08)" />
                  <circle cx={projectX(hq.lng)} cy={projectY(hq.lat)} r="8" fill="none" stroke="rgba(124,255,178,0.6)" strokeWidth="1">
                    <animate attributeName="r" values="6;18" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0" dur="3s" repeatCount="indefinite" />
                  </circle>
                  <circle cx={projectX(hq.lng)} cy={projectY(hq.lat)} r="3.4" fill="#7cffb2" />
                </g>

                {stateOrder.map((name) => {
                  const c = stateCentroids[name];
                  return (
                    <text
                      key={name}
                      x={projectX(c.labelLng)}
                      y={projectY(c.labelLat)}
                      textAnchor="middle"
                      fill={state === name ? "rgba(124,255,178,0.95)" : "rgba(237,233,224,0.35)"}
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="8"
                      letterSpacing="1.4"
                      aria-hidden
                    >
                      {c.code}
                    </text>
                  );
                })}
              </svg>

              <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-2 font-plex text-[8px] uppercase tracking-[0.12em] text-bone/60">
                  <span className="h-[5px] w-[5px] rounded-full bg-flare" /> Signalling
                </span>
                <span className="flex items-center gap-2 font-plex text-[8px] uppercase tracking-[0.12em] text-bone/60">
                  <span className="h-[5px] w-[5px] rounded-full bg-glow" /> Telecom
                </span>
                <span className="flex items-center gap-2 font-plex text-[8px] uppercase tracking-[0.12em] text-bone/60">
                  <span className="h-[6px] w-[6px] rounded-full border border-glow bg-glow/20" /> Head office · Navi Mumbai
                </span>
              </div>
            </div>
            <p className="mt-3 font-plex text-[8.5px] uppercase leading-relaxed tracking-[0.1em] text-dim">
              Boundaries: Census of India districts. Markers show published works locations.
              {activeProject ? (
                <span className="ml-2 text-glow">
                  {activeProject.shortTitle} — {activeProject.location}
                </span>
              ) : null}
            </p>
          </div>

          <div className="flex flex-col">
            <div className="border-t border-edge">
              {stateOrder.map((name) => {
                const isSelected = state === name;
                const fact = meta.get(name);
                return (
                  <div key={name} className="border-b border-edge">
                    <button
                      type="button"
                      onClick={() => setState(name)}
                      aria-expanded={isSelected}
                      className="group flex w-full items-center gap-4 py-4 text-left"
                    >
                      <span
                        className="my-2 h-[5px] w-[5px] shrink-0 rounded-full transition-all duration-300"
                        style={{
                          background: isSelected ? "#7cffb2" : "rgba(237,233,224,0.25)",
                          boxShadow: isSelected ? "0 0 10px rgba(124,255,178,0.8)" : "none",
                        }}
                      />
                      <span
                        className={[
                          "text-[clamp(1.2rem,2vw,1.55rem)] tracking-[-0.02em] transition-colors duration-300",
                          isSelected ? "text-bone" : "text-bone/60 group-hover:text-bone",
                        ].join(" ")}
                      >
                        {name}
                      </span>
                      <span className="ml-auto font-plex text-[10px] tracking-[0.12em] text-dim">
                        {String(countFor(name)).padStart(2, "0")}
                      </span>
                    </button>
                    <div
                      className="grid overflow-hidden transition-[grid-template-rows,opacity] duration-500"
                      style={{
                        gridTemplateRows: isSelected ? "1fr" : "0fr",
                        opacity: isSelected ? 1 : 0,
                      }}
                    >
                      <div className="min-h-0">
                        <p className="pb-3 pl-5 text-[12px] leading-[1.65] text-fog">
                          {fact?.sites}
                        </p>
                        {isSelected && selectedProjects.length > 0 ? (
                          <div className="mb-4 grid gap-1 pl-5">
                            {selectedProjects.slice(0, 3).map((project) => (
                              <Link
                                key={project.id}
                                href={`/projects/${project.slug}`}
                                className="flex items-center gap-2 border-t border-edge-soft py-1.5 font-plex text-[9px] uppercase tracking-[0.06em] text-bone/55 transition-colors hover:text-glow"
                              >
                                <span
                                  className="h-[3px] w-[3px] rounded-full"
                                  style={{
                                    background:
                                      project.division === "signalling" ? "var(--flare)" : "var(--glow)",
                                  }}
                                />
                                {project.shortTitle}
                              </Link>
                            ))}
                            {selectedProjects.length > 3 ? (
                              <p className="pt-1 font-plex text-[8.5px] uppercase tracking-[0.1em] text-dim">
                                + {selectedProjects.length - 3} more in the register
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { value: "19", label: "Works" },
                { value: "05", label: "States" },
                { value: "11", label: "Partners" },
              ].map((stat) => (
                <div key={stat.label} className="border-t border-edge pt-3">
                  <p className="font-plex text-[clamp(1.6rem,2.8vw,2.2rem)] leading-none tracking-[-0.03em] text-bone">
                    {stat.value}
                  </p>
                  <p className="exp-label mt-2">{stat.label}</p>
                </div>
              ))}
            </div>

            <p className="mt-6 border-l border-edge pl-4 text-[12px] leading-[1.65] text-fog">
              Office inside the Belapur Railway Station building, Navi Mumbai. Maintenance continues
              across the Konkan and Central Railway routes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
