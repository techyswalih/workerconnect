import { FaBolt, FaHammer, FaPaintRoller, FaWrench, FaRupeeSign } from "react-icons/fa";

/* Decorative rotating 3D objects in the gold theme. Purely visual. */

const FACES = [FaBolt, FaWrench, FaHammer, FaPaintRoller, FaBolt, FaWrench];

export function Cube({ size = 84, className = "", style }) {
  return (
    <div aria-hidden="true" className={`scene3d ${className}`} style={style}>
      <div className="cube" style={{ "--s": `${size}px` }}>
        {FACES.map((Icon, i) => (
          <span key={i} className="cube__face">
            <Icon />
          </span>
        ))}
      </div>
    </div>
  );
}

export function Coin({ size = 92, className = "", style }) {
  const layers = Array.from({ length: 9 }, (_, i) => i - 4);
  return (
    <div aria-hidden="true" className={`scene3d ${className}`} style={style}>
      <div className="coin" style={{ "--s": `${size}px` }}>
        {layers.map((z) => (
          <span key={z} className="coin__layer" style={{ transform: `translateZ(${z}px)` }} />
        ))}
        <span className="coin__face coin__face--front">
          <FaRupeeSign />
        </span>
        <span className="coin__face coin__face--back">
          <FaRupeeSign />
        </span>
      </div>
    </div>
  );
}

export function Gyro({ size = 120, className = "", style }) {
  return (
    <div aria-hidden="true" className={`scene3d ${className}`} style={style}>
      <div className="gyro" style={{ "--s": `${size}px` }}>
        <span className="gyro__ring" />
        <span className="gyro__ring" />
        <span className="gyro__ring" />
        <span className="gyro__core" />
      </div>
    </div>
  );
}

export function Orb({ size = 28, className = "", style }) {
  return <span aria-hidden="true" className={`orb3d block ${className}`} style={{ width: size, height: size, ...style }} />;
}
