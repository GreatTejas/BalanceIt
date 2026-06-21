import { NavLink } from "react-router";

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#060606] border-t border-[#131313] flex justify-around items-end px-3 pt-3 pb-7">

      <NavLink to="/" end>
        {({ isActive }) => (
          <div className="flex flex-col items-center gap-1">
            <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={isActive ? "#27ae60" : "#FFFFFF"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
              <polyline points="9 21 9 12 15 12 15 21"/>
            </svg>
            <span className={`text-[10px] font-medium tracking-wide ${isActive ? "text-[#27ae60]" : "text-[#FFFFFF]"}`}>Home</span>
          </div>
        )}
      </NavLink>

      <NavLink to="/stats">
        {({ isActive }) => (
          <div className="flex flex-col items-center gap-1">
            <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={isActive ? "#27ae60" : "#FFFFFF"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1={18} y1={20} x2={18} y2={10}/>
              <line x1={12} y1={20} x2={12} y2={4}/>
              <line x1={6} y1={20} x2={6} y2={14}/>
            </svg>
            <span className={`text-[10px] font-medium tracking-wide ${isActive ? "text-[#27ae60]" : "text-[#FFFFFF]"}`}>Stats</span>
          </div>
        )}
      </NavLink>

      <NavLink to="/add-food">
        {({ isActive }) => (
          <div className="flex flex-col items-center gap-1">
            <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={isActive ? "#27ae60" : "#FFFFFF"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx={12} cy={12} r={9}/>
              <line x1={12} y1={8} x2={12} y2={16}/>
              <line x1={8} y1={12} x2={16} y2={12}/>
            </svg>
            <span className={`text-[10px] font-medium tracking-wide ${isActive ? "text-[#27ae60]" : "text-[#FFFFFF]"}`}>Add</span>
          </div>
        )}
      </NavLink>

      <NavLink to="/profile">
        {({ isActive }) => (
          <div className="flex flex-col items-center gap-1">
            <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={isActive ? "#27ae60" : "#FFFFFF"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
              <circle cx={12} cy={7} r={4}/>
            </svg>
            <span className={`text-[10px] font-medium tracking-wide ${isActive ? "text-[#27ae60]" : "text-[#FFFFFF]"}`}>Profile</span>
          </div>
        )}
      </NavLink>

    </nav>
  );
}