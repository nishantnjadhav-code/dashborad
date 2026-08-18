import React from 'react'
import { ArrowRight, Droplets, Thermometer, Wind, Leaf } from 'lucide-react'

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-600 via-green-500 to-blue-600 text-white">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-green-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300 rounded-full blur-3xl"></div>
      </div>
      
      <div className="container mx-auto px-4 py-20 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-block bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <span className="text-sm font-semibold">🚀 AI Powered Smart Farming</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              AI Powered Smart <br />
              <span className="text-yellow-300">Irrigation System</span>
            </h1>
            <p className="text-lg md:text-xl text-green-100 mb-8 max-w-lg">
              Transform your farming with real-time sensor data, AI recommendations, 
              and smart irrigation solutions. Save water, increase yield, and grow smarter.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-yellow-400 hover:bg-yellow-500 text-green-900 font-semibold px-8 py-3 rounded-full flex items-center gap-2 transition-all transform hover:scale-105">
                Get Started
                <ArrowRight size={20} />
              </button>
              <button className="border-2 border-white/30 hover:bg-white/10 px-8 py-3 rounded-full transition-all">
                Learn More
              </button>
            </div>
            
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full">
                  <Droplets size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold">65%</p>
                  <p className="text-sm text-green-100">Soil Moisture</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full">
                  <Thermometer size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold">28°C</p>
                  <p className="text-sm text-green-100">Temperature</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full">
                  <Wind size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold">55%</p>
                  <p className="text-sm text-green-100">Humidity</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full">
                  <Leaf size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold">82</p>
                  <p className="text-sm text-green-100">Air Quality</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-500/20 p-4 rounded-xl text-center">
                  <div className="text-3xl mb-2">🌱</div>
                  <p className="font-semibold">Smart Sensors</p>
                  <p className="text-sm text-green-100">Real-time monitoring</p>
                </div>
                <div className="bg-blue-500/20 p-4 rounded-xl text-center">
                  <div className="text-3xl mb-2">🤖</div>
                  <p className="font-semibold">AI Assistant</p>
                  <p className="text-sm text-green-100">Smart recommendations</p>
                </div>
                <div className="bg-purple-500/20 p-4 rounded-xl text-center">
                  <div className="text-3xl mb-2">🎤</div>
                  <p className="font-semibold">Voice Control</p>
                  <p className="text-sm text-green-100">Multi-language</p>
                </div>
                <div className="bg-yellow-500/20 p-4 rounded-xl text-center">
                  <div className="text-3xl mb-2">📊</div>
                  <p className="font-semibold">Analytics</p>
                  <p className="text-sm text-green-100">Data insights</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero