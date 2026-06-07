
import React from 'react';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-32 px-4 md:px-10 bg-gradient-to-b from-[#dbdbdb] to-white text-black">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 p-12 rounded-[3rem] bg-white shadow-[inset_20px_20px_60px_#e0e0e0,inset_-20px_-20px_60px_#ffffff]">
        <div className="md:col-span-4">
          <h2 className="text-xs uppercase tracking-widest text-black/40 mb-4">Background</h2>
          <h3 className="font-playfair text-4xl italic mb-8">Creative Developer based in India</h3>
        </div>
        
        <div className="md:col-span-7 md:col-start-6">
          <div className="space-y-8 text-xl md:text-2xl font-light leading-relaxed">
            <p>
              I am Manav Singh, a creative developer specializing in building 
              experiences that bridge the gap between imagination and execution.
            </p>
            <p className="text-black/60">
              My approach is centered around meticulous motion, robust performance, and aesthetic 
              excellence. Whether it's a 3D WebGL ecosystem or a high-performance React app, 
              I bring a unified vision of design and code.
            </p>
            
            <div className="pt-12 grid grid-cols-2 gap-8 text-sm uppercase tracking-widest font-medium">
              <div>
                <p className="text-black/30 mb-4">Technologies</p>
                <ul className="space-y-2">
                  <li>Three.js / R3F</li>
                  <li>React / Next.js</li>
                  <li>GSAP / Framer</li>
                  <li>Flutter / Dart</li>
                </ul>
              </div>
              <div>
                <p className="text-black/30 mb-4">Philosophy</p>
                <ul className="space-y-2">
                  <li>Form follows Function</li>
                  <li>Performance is UI</li>
                  <li>Micro-Interactions</li>
                  <li>Storytelling</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
