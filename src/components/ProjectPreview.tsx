import type { ProjectItem } from '../data/portfolio';

interface ProjectPreviewProps {
  type: ProjectItem['previewType'];
  accent: ProjectItem['accent'];
}

const PLATE_PALETTE: Record<
  ProjectItem['accent'],
  { bg: string; node: string; nodeAlt: string; primary: string; secondary: string; soft: string }
> = {
  purple: {
    bg: '#0f1f45',
    node: '#172e63',
    nodeAlt: '#132752',
    primary: '#38bdf8',
    secondary: '#34d399',
    soft: '#bae6fd',
  },
  cyan: {
    bg: '#0d2b36',
    node: '#133e4d',
    nodeAlt: '#103441',
    primary: '#2dd4bf',
    secondary: '#60a5fa',
    soft: '#99f6e4',
  },
  blue: {
    bg: '#0f172a',
    node: '#1e293b',
    nodeAlt: '#162033',
    primary: '#60a5fa',
    secondary: '#2dd4bf',
    soft: '#bfdbfe',
  },
};

export function ProjectPreview({ type, accent }: ProjectPreviewProps) {
  const { bg, node, nodeAlt, primary, secondary, soft } = PLATE_PALETTE[accent];

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-[#0f172a]/12"
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {/* Crisp architectural drafting grid */}
      <div
        className="absolute inset-0 opacity-24"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
      <div
        className="absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at 22% 20%, ${primary}38, transparent 58%), radial-gradient(circle at 84% 86%, ${secondary}30, transparent 54%)`,
        }}
      />

      <svg
        viewBox="0 0 320 200"
        className="relative h-full w-full p-3 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        fill="none"
      >
        {type === 'copyforge' && (
          <g>
            <rect x="20" y="72" width="66" height="54" rx="5" fill={node} stroke={primary} strokeWidth="1.4" />
            <text x="53" y="96" textAnchor="middle" fill="#ffffff" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">Batch</text>
            <text x="53" y="109" textAnchor="middle" fill={soft} fontSize="8" fontFamily="JetBrains Mono">100+ SKUs</text>

            <path d="M86 99 H118 M118 99 L126 56 H142 M118 99 L126 142 H142" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.5" />

            <rect x="142" y="34" width="84" height="44" rx="5" fill={nodeAlt} stroke={primary} strokeWidth="1.6" />
            <text x="184" y="54" textAnchor="middle" fill="#ffffff" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">LLaMA 3.3</text>
            <text x="184" y="67" textAnchor="middle" fill={soft} fontSize="8" fontFamily="JetBrains Mono">70B Primary</text>

            <rect x="142" y="120" width="84" height="44" rx="5" fill={nodeAlt} stroke={secondary} strokeWidth="1.4" />
            <text x="184" y="140" textAnchor="middle" fill="#ffffff" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">LLaMA 4</text>
            <text x="184" y="153" textAnchor="middle" fill={secondary} fontSize="8" fontFamily="JetBrains Mono">Scout Fallback</text>

            <path d="M226 56 H244 V99 H254 M226 142 H244 V99" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.5" />

            <rect x="254" y="68" width="48" height="62" rx="5" fill={node} stroke={primary} strokeWidth="1.5" />
            <text x="278" y="96" textAnchor="middle" fill="#ffffff" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">99.8%</text>
            <text x="278" y="109" textAnchor="middle" fill={soft} fontSize="8" fontFamily="JetBrains Mono">&lt;12s</text>
          </g>
        )}

        {type === 'parkiq' && (
          <g>
            {[0, 1, 2, 3].map((col) =>
              [0, 1].map((row) => {
                const x = 36 + col * 64;
                const y = 34 + row * 72;
                const occupied = (col === 0 && row === 0) || (col === 2 && row === 1) || (col === 3 && row === 0);
                const selected = col === 1 && row === 0;
                return (
                  <g key={`${col}-${row}`}>
                    <rect
                      x={x}
                      y={y}
                      width="52"
                      height="56"
                      rx="4"
                      fill={selected ? `${primary}36` : occupied ? node : nodeAlt}
                      stroke={selected ? primary : occupied ? secondary : '#ffffff40'}
                      strokeWidth={selected ? 2 : 1.1}
                    />
                    <text x={x + 26} y={y + 24} textAnchor="middle" fill="#ffffff" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">
                      {row === 0 ? 'A' : 'B'}{col + 1}
                    </text>
                    <text x={x + 26} y={y + 40} textAnchor="middle" fill={selected ? soft : occupied ? secondary : '#cbd5e1'} fontSize="7" fontFamily="JetBrains Mono">
                      {selected ? 'LOCKED' : occupied ? 'BUSY' : 'OPEN'}
                    </text>
                  </g>
                );
              })
            )}
            <rect x="70" y="166" width="180" height="20" rx="4" fill={node} stroke={primary} strokeOpacity="0.65" />
            <text x="160" y="179" textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono">
              Atomic Lock · HMAC Verified
            </text>
          </g>
        )}

        {type === 'videocall' && (
          <g>
            {[
              { x: 160, y: 40, label: 'Peer 1' },
              { x: 64, y: 100, label: 'Peer 2' },
              { x: 256, y: 100, label: 'Peer 3' },
              { x: 112, y: 162, label: 'Peer 4' },
              { x: 208, y: 162, label: 'Peer 5' },
            ].map((pNode, i, arr) => (
              <g key={pNode.label}>
                {arr.slice(i + 1).map((target) => (
                  <line
                    key={`${pNode.label}-${target.label}`}
                    x1={pNode.x}
                    y1={pNode.y}
                    x2={target.x}
                    y2={target.y}
                    stroke={i === 0 ? primary : '#ffffff'}
                    strokeOpacity={i === 0 ? 0.72 : 0.28}
                    strokeWidth="1.4"
                  />
                ))}
              </g>
            ))}
            {[
              { x: 160, y: 40, label: 'HOST' },
              { x: 64, y: 100, label: 'P2' },
              { x: 256, y: 100, label: 'P3' },
              { x: 112, y: 162, label: 'P4' },
              { x: 208, y: 162, label: 'P5' },
            ].map((pNode, i) => (
              <g key={pNode.label}>
                <circle cx={pNode.x} cy={pNode.y} r={i === 0 ? 18 : 14} fill={node} stroke={i === 0 ? primary : secondary} strokeWidth="1.8" />
                <text x={pNode.x} y={pNode.y + 3} textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">
                  {pNode.label}
                </text>
              </g>
            ))}
            <text x="160" y="106" textAnchor="middle" fill={soft} fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">
              &lt;180ms WebRTC
            </text>
          </g>
        )}

        {type === 'amiap' && (
          <g>
            <rect x="24" y="34" width="102" height="130" rx="5" fill={node} stroke={primary} strokeWidth="1.4" />
            <line x1="36" y1="58" x2="98" y2="58" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2.2" />
            <line x1="36" y1="74" x2="110" y2="74" stroke="#ffffff" strokeOpacity="0.38" strokeWidth="2" />
            <line x1="36" y1="90" x2="88" y2="90" stroke="#ffffff" strokeOpacity="0.38" strokeWidth="2" />
            <rect x="34" y="114" width="82" height="36" rx="4" fill={`${primary}2e`} stroke={primary} strokeWidth="1.2" />
            <text x="75" y="130" textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">Vision OCR</text>
            <text x="75" y="142" textAnchor="middle" fill={soft} fontSize="7" fontFamily="JetBrains Mono">Generic Match</text>

            <path d="M128 99 H162" stroke={primary} strokeWidth="1.8" strokeDasharray="3 3" />

            <circle cx="230" cy="99" r="56" fill={node} stroke={secondary} strokeOpacity="0.65" strokeWidth="1.4" />
            <circle cx="230" cy="99" r="36" fill="none" stroke={primary} strokeOpacity="0.58" strokeDasharray="4 4" />
            <circle cx="230" cy="99" r="7" fill={primary} />
            <circle cx="206" cy="78" r="5" fill="#ffffff" />
            <circle cx="258" cy="86" r="5" fill="#ffffff" />
            <circle cx="242" cy="128" r="5" fill={secondary} />
            <text x="230" y="174" textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono">
              2dsphere Pharmacy Radius
            </text>
          </g>
        )}

        {type === 'quizzy' && (
          <g>
            <rect x="28" y="34" width="264" height="132" rx="5" fill={nodeAlt} stroke={secondary} strokeOpacity="0.55" strokeWidth="1.4" />
            <rect x="44" y="50" width="94" height="9" rx="2" fill={primary} />
            <rect x="44" y="68" width="224" height="6" rx="2" fill="#ffffff" fillOpacity="0.34" />
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x="44"
                y={88 + i * 24}
                width={i === 1 ? 230 : 210}
                height="16"
                rx="4"
                fill={i === 1 ? `${primary}36` : node}
                stroke={i === 1 ? primary : '#ffffff35'}
                strokeWidth={i === 1 ? 1.5 : 1}
              />
            ))}
            <text x="268" y="57" textAnchor="end" fill={secondary} fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">
              DeepSeek-R1
            </text>
          </g>
        )}

        {type === 'blograg' && (
          <g>
            <line x1="60" y1="100" x2="176" y2="66" stroke={primary} strokeOpacity="0.85" strokeWidth="1.6" />
            <line x1="60" y1="100" x2="210" y2="112" stroke={primary} strokeOpacity="0.58" strokeWidth="1.4" />
            <line x1="60" y1="100" x2="162" y2="144" stroke={secondary} strokeOpacity="0.6" strokeWidth="1.3" />
            <rect x="24" y="82" width="68" height="36" rx="4" fill={node} stroke={primary} strokeWidth="1.5" />
            <text x="58" y="103" textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">Query</text>
            {[
              [176, 66], [198, 54], [224, 72], [210, 112], [240, 108], [258, 128], [162, 144], [188, 152],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={idx < 3 ? 6.5 : 4.5} fill={idx === 0 ? primary : secondary} fillOpacity={idx === 0 ? 1 : 0.82} />
            ))}
            <text x="218" y="176" textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono">
              FAISS Vector Index · &lt;100ms
            </text>
          </g>
        )}

        {type === 'zerodha' && (
          <g>
            <path d="M28 148 L74 128 L112 138 L158 88 L206 102 L248 64 L292 48" stroke={primary} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M28 148 L74 128 L112 138 L158 88 L206 102 L248 64 L292 48 V168 H28 Z" fill={primary} fillOpacity="0.16" />
            {[54, 96, 138, 180, 222, 264].map((x, idx) => {
              const h = [28, 36, 22, 42, 30, 46][idx];
              const y = 152 - h - idx * 10;
              return <rect key={x} x={x} y={Math.max(36, y)} width="8" height={h} rx="2" fill={idx % 2 === 0 ? primary : secondary} fillOpacity="0.88" />;
            })}
          </g>
        )}

        {type === 'wanderlust' && (
          <g>
            <path d="M48 142 C96 42, 188 168, 270 58" stroke="#ffffff" strokeWidth="2" strokeDasharray="5 5" strokeOpacity="0.7" />
            <circle cx="48" cy="142" r="9" fill={node} stroke={primary} strokeWidth="2.2" />
            <circle cx="158" cy="108" r="7" fill={node} stroke={secondary} strokeWidth="2.2" />
            <circle cx="270" cy="58" r="10" fill={`${primary}36`} stroke={primary} strokeWidth="2.2" />
            <circle cx="270" cy="58" r="3.5" fill={primary} />
            <rect x="34" y="34" width="110" height="36" rx="4" fill={node} stroke="#ffffff40" />
            <text x="89" y="50" textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">MVC + Cloudinary</text>
            <text x="89" y="61" textAnchor="middle" fill={soft} fontSize="7" fontFamily="JetBrains Mono">Map Discovery</text>
          </g>
        )}

        {type === 'dsa' && (
          <g>
            <line x1="160" y1="42" x2="96" y2="96" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" />
            <line x1="160" y1="42" x2="224" y2="96" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" />
            <line x1="96" y1="96" x2="60" y2="152" stroke={secondary} strokeOpacity="0.72" strokeWidth="1.4" />
            <line x1="96" y1="96" x2="132" y2="152" stroke={secondary} strokeOpacity="0.72" strokeWidth="1.4" />
            <line x1="224" y1="96" x2="188" y2="152" stroke={secondary} strokeOpacity="0.72" strokeWidth="1.4" />
            <line x1="224" y1="96" x2="260" y2="152" stroke={secondary} strokeOpacity="0.72" strokeWidth="1.4" />
            {[
              [160, 42, 'DP'],
              [96, 96, 'BFS'],
              [224, 96, 'DFS'],
              [60, 152, 'O(n)'],
              [132, 152, 'BS'],
              [188, 152, 'DAG'],
              [260, 152, 'Heap'],
            ].map(([cx, cy, label]) => (
              <g key={String(label)}>
                <circle cx={Number(cx)} cy={Number(cy)} r="17" fill={node} stroke={primary} strokeWidth="1.8" />
                <text x={Number(cx)} y={Number(cy) + 3} textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">
                  {label}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
