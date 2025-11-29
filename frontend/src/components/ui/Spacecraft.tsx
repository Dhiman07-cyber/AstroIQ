import React, { useState } from 'react';

interface Achievement {
  title: string;
  description: string;
  link: string;
}

interface SpacecraftProps {
  className?: string;
}

const achievements: Achievement[] = [
  {
    title: "Gaganyaan Service Module Propulsion System",
    description: "Successful hot tests of the Gaganyaan Service Module Propulsion System, marking a significant milestone in India's human spaceflight program.",
    link: "https://www.isro.gov.in/Successful_hot_tests_Gaganyaan_SMPS.html"
  },
  {
    title: "Aditya-L1 Captures X-Class Solar Flare",
    description: "India's first solar observatory captured a significant X-class solar flare, advancing our understanding of solar phenomena.",
    link: "https://www.isro.gov.in/SUIT_Aditya-L1_Captures_SolarFlare.html"
  },
  {
    title: "Space Docking Success – SpaDeX Mission",
    description: "Successful demonstration of space docking capabilities, enhancing India's space technology expertise.",
    link: "https://www.isro.gov.in/mission_SpaDeX.html"
  },
  {
    title: "PSLV-C61 Launch of EOS‑09",
    description: "Successful launch of Earth Observation Satellite (EOS-09), expanding India's earth observation capabilities.",
    link: "https://www.isro.gov.in/Mission_PSLV_C61_EOS_09.html"
  },
  {
    title: "100th Sriharikota Launch – GSLV‑F15 & NVS‑02",
    description: "Historic 100th launch from Sriharikota, successfully deploying the NVS-02 navigation satellite.",
    link: "https://www.isro.gov.in/GSLV-F15_NVS-02_Mission.html"
  }
];

export const Spacecraft: React.FC<SpacecraftProps> = ({ className }) => {
  const [isCardVisible, setIsCardVisible] = useState(false);

  const showCard = () => setIsCardVisible(true);
  const hideCard = () => setIsCardVisible(false);

  return (
    <div className={`spacecraft-container relative inline-flex items-center justify-center ${className || ''}`}>
      {/* Achievement Card */}
      <div 
        className={`achievement-card absolute left-0 top-1/2 transform -translate-x-full -translate-y-1/2 transition-all duration-300 ease-in-out max-h-[70vh]
          ${isCardVisible ? 'opacity-100 translate-x-[5px]' : 'opacity-0 pointer-events-none translate-x-[0px]'}`}
        onMouseEnter={showCard}
        onMouseLeave={hideCard}
      >
        <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md rounded-xl p-4 shadow-[0_8px_32px_0_rgba(31,38,135,0.2)] border border-white/20 w-72">
          <div className="relative mb-3">
            <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600/30 via-indigo-600/30 to-blue-600/30 rounded-lg px-3 py-1 border border-white/20">
              <span className="text-lg font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300 font-mono tracking-wider">
                ISRO
              </span>
            </div>
            <div className="bg-gradient-to-r from-indigo-500/10 to-blue-500/10 rounded-lg p-3 pt-6">
              <h2 className="text-base font-medium text-white/80 text-center mt-1">
                Major Achievements
              </h2>
            </div>
          </div>
          <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar scroll-smooth">
            <div className="space-y-3 animate-scroll">
              {achievements.map((achievement, index) => (
                <a
                  key={index}
                  href={achievement.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block group"
                >
                  <div className="p-3 rounded-lg transition-all duration-300 bg-gradient-to-br from-white/5 to-transparent hover:from-white/10 hover:to-white/5 border border-white/10 hover:border-white/20 shadow-lg hover:shadow-xl transform hover:translate-y-[-2px]">
                    <h3 className="text-sm font-bold text-white/90 group-hover:text-white mb-1.5 bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                      {achievement.title}
                    </h3>
                    <p className="text-xs text-white/70 group-hover:text-white/90 leading-relaxed">
                      {achievement.description}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add custom scrollbar and animation styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
          transition: all 0.3s ease;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        .custom-scrollbar {
          scroll-behavior: smooth;
          overflow-y: overlay;
        }
        .animate-scroll > * {
          opacity: 0;
          transform: translateY(10px);
          animation: fadeInUp 0.5s ease forwards;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-scroll > *:nth-child(1) { animation-delay: 0.1s; }
        .animate-scroll > *:nth-child(2) { animation-delay: 0.2s; }
        .animate-scroll > *:nth-child(3) { animation-delay: 0.3s; }
        .animate-scroll > *:nth-child(4) { animation-delay: 0.4s; }
        .animate-scroll > *:nth-child(5) { animation-delay: 0.5s; }
      `}} />

      {/* Spacecraft SVG */}
      <div 
        className="spacecraft w-96 h-96 transform hover:scale-105 transition-transform duration-300 cursor-pointer"
        onMouseEnter={showCard}
        onMouseLeave={hideCard}
      >
        <svg
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: '100%', height: '100%' }}
          className="filter drop-shadow-2xl"
        >
          {/* Main Body */}
          <g filter="url(#filter0_d)">
            <path
              d="M100 35C94 35 85 38 85 45L82 125C82 132 90 140 100 140C110 140 118 132 118 125L115 45C115 38 106 35 100 35Z"
              fill="url(#paint0_linear)"
            />
          </g>

          {/* Top Dish */}
          <g filter="url(#filter1_d)">
            <ellipse
              cx="100"
              cy="35"
              rx="30"
              ry="10"
              fill="url(#paint1_linear)"
            />
          </g>
          
          {/* Solar Panels */}
          <g filter="url(#filter2_d)">
            <rect
              x="40"
              y="70"
              width="30"
              height="60"
              fill="url(#paint2_linear)"
            />
          </g>
          
          <g filter="url(#filter3_d)">
            <rect
              x="130"
              y="70"
              width="30"
              height="60"
              fill="url(#paint3_linear)"
            />
          </g>
          
          {/* Solar Panel Details */}
          <rect x="45" y="75" width="20" height="8" fill="#2C3E50" />
          <rect x="45" y="87" width="20" height="8" fill="#2C3E50" />
          <rect x="45" y="99" width="20" height="8" fill="#2C3E50" />
          <rect x="45" y="111" width="20" height="8" fill="#2C3E50" />
          
          <rect x="135" y="75" width="20" height="8" fill="#2C3E50" />
          <rect x="135" y="87" width="20" height="8" fill="#2C3E50" />
          <rect x="135" y="99" width="20" height="8" fill="#2C3E50" />
          <rect x="135" y="111" width="20" height="8" fill="#2C3E50" />
          
          {/* Antennas */}
          <g filter="url(#filter4_d)">
            <path
              d="M92 32L80 15M108 32L120 15"
              stroke="#ECF0F1"
              strokeWidth="2"
            />
          </g>
          
          {/* Small Lights */}
          <circle className="spacecraft-light animate-pulse" cx="100" cy="50" r="2" fill="#00BFFF" />
          <circle className="spacecraft-light animate-pulse" cx="100" cy="70" r="2" fill="#00FFCC" />
          <circle className="spacecraft-light animate-pulse" cx="100" cy="90" r="2" fill="#00BFFF" />
          
          {/* ISRO Logo */}
          <circle cx="100" cy="110" r="12" fill="#0074D9" />
          <text x="82" y="113" fill="white" fontSize="11" fontWeight="bold" fontFamily="'Rajdhani', sans-serif">ISRO</text>
          
          {/* Thrusters */}
          <g filter="url(#filter5_d)">
            <path
              d="M92 140L88 160M108 140L112 160"
              stroke="url(#paint4_linear)"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-pulse"
            />
          </g>
          
          <defs>
            {/* Filters for glow effects */}
            <filter id="filter0_d" x="77" y="30" width="46" height="120" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset />
              <feGaussianBlur stdDeviation="2.5" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0.5 0 0 0 0 1 0 0 0 0.5 0" />
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
            </filter>
            
            <filter id="filter1_d" x="65" y="20" width="70" height="35" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset />
              <feGaussianBlur stdDeviation="2.5" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0.5 0 0 0 0 1 0 0 0 0.5 0" />
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
            </filter>
            
            <filter id="filter2_d" x="35" y="65" width="40" height="70" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset />
              <feGaussianBlur stdDeviation="2.5" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0.5 0 0 0 0 1 0 0 0 0.3 0" />
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
            </filter>
            
            <filter id="filter3_d" x="125" y="65" width="40" height="70" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset />
              <feGaussianBlur stdDeviation="2.5" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0.5 0 0 0 0 1 0 0 0 0.3 0" />
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
            </filter>
            
            <filter id="filter4_d" x="74" y="9" width="52" height="29" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset />
              <feGaussianBlur stdDeviation="2.5" />
              <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0" />
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
            </filter>
            
            <filter id="filter5_d" x="83" y="135" width="34" height="30" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset />
              <feGaussianBlur stdDeviation="2" />
              <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 0.5 0 0 0 0 0 0 0 0 0.7 0" />
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
            </filter>
            
            {/* Gradients */}
            <linearGradient id="paint0_linear" x1="100" y1="35" x2="100" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ECF0F1" />
              <stop offset="1" stopColor="#BDC3C7" />
            </linearGradient>
            
            <linearGradient id="paint1_linear" x1="100" y1="25" x2="100" y2="45" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3498DB" />
              <stop offset="1" stopColor="#2980B9" />
            </linearGradient>
            
            <linearGradient id="paint2_linear" x1="55" y1="70" x2="55" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3498DB" />
              <stop offset="1" stopColor="#2980B9" />
            </linearGradient>
            
            <linearGradient id="paint3_linear" x1="145" y1="70" x2="145" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3498DB" />
              <stop offset="1" stopColor="#2980B9" />
            </linearGradient>
            
            <linearGradient id="paint4_linear" x1="100" y1="140" x2="100" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#F39C12" />
              <stop offset="1" stopColor="#FF5722" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}; 