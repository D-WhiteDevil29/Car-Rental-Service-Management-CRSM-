// src/components/LiquidBackground.jsx
import '../assets/styles/LiquidBackground.css';

const LiquidBackground = () => {
  return (
    <div className="relative w-full h-full flex justify-center items-center">
      <div className="liquid-shape w-96 h-48 bg-gradient-to-r from-blue-500 to-purple-500"></div>
    </div>
  );
};

export default LiquidBackground;
