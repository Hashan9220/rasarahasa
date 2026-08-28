import { useState, useRef, useEffect } from 'react';
import './test.css';

export default function Test() {
  const [connections, setConnections] = useState([]);
  const button1Ref = useRef(null);
  const button2Ref = useRef(null);
  const button3Ref = useRef(null);
  const button4Ref = useRef(null);

  useEffect(() => {
    const updateConnections = () => {
      const getCenter = (element) => {
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        };
      };

      const createCurvePath = (from, to) => {
        const fromPos = getCenter(from);
        const toPos = getCenter(to);
        
        if (!fromPos || !toPos) return '';

        const dx = toPos.x - fromPos.x;
        const dy = toPos.y - fromPos.y;

        const cx1 = fromPos.x + dx * 0.5;
        const cy1 = fromPos.y - Math.abs(dx) * 0.3;
        const cx2 = toPos.x - dx * 0.5;
        const cy2 = toPos.y - Math.abs(dx) * 0.3;

        return `M ${fromPos.x} ${fromPos.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toPos.x} ${toPos.y}`;
      };

      const newConnections = [
        { path: createCurvePath(button1Ref.current, button3Ref.current), className: 'curve-blue' },
        { path: createCurvePath(button2Ref.current, button4Ref.current), className: 'curve-pink' },
        { path: createCurvePath(button1Ref.current, button4Ref.current), className: 'curve-purple' }
      ];

      setConnections(newConnections);
    };

    updateConnections();
    window.addEventListener('resize', updateConnections);
    return () => window.removeEventListener('resize', updateConnections);
  }, []);

  return (
    <div className="container">
      <svg className="curve-overlay">
        {connections.map((conn, index) => (
          <path
            key={index}
            d={conn.path}
            className={`curve-line ${conn.className}`}
          />
        ))}
      </svg>

      <div className="section section-a">
        <h2>Section A</h2>
        <button ref={button1Ref} className="btn btn-1">
          Button 1
        </button>
        <button ref={button2Ref} className="btn btn-2">
          Button 2
        </button>
      </div>
      <div className="div">

      </div>

      <div className="section section-b">
        <h2>Section B</h2>
        <button ref={button3Ref} className="btn btn-3">
          Button 3
        </button>
        <button ref={button4Ref} className="btn btn-4">
          Button 4
        </button>
      </div>

      
    </div>
  );
}