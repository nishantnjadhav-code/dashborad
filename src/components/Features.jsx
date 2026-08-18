import React from 'react'
import { 
  Activity, 
  Brain, 
  Cloud, 
  Droplets, 
  Leaf, 
  Bell, 
  BarChart3, 
  Mic,
  Shield,
  Zap,
  Users,
  Award
} from 'lucide-react'

const Features = () => {
  const features = [
    {
      icon: Activity,
      title: 'Live Monitoring',
      description: 'Real-time sensor data for soil moisture, temperature, humidity, and air quality.',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: Brain,
      title: 'AI Advice',
      description: 'Intelligent recommendations based on sensor data and weather forecasts.',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: Cloud,
      title: 'Weather Forecast',
      description: 'Accurate weather predictions to help plan irrigation schedules.',
      color: 'from-cyan-500 to-cyan-600'
    },
    {
      icon: Droplets,
      title: 'Water Saving',
      description: 'Optimize water usage with smart irrigation scheduling and alerts.',
      color: 'from-blue-400 to-blue-500'
    },
    {
      icon: Leaf,
      title: 'Crop Health',
      description: 'Monitor and maintain optimal growing conditions for maximum yield.',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: Bell,
      title: 'Smart Alerts',
      description: 'Instant notifications for critical conditions and actionable insights.',
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      icon: BarChart3,
      title: 'Data Analytics',
      description: 'Comprehensive data visualization and historical trend analysis.',
      color: 'from-indigo-500 to-indigo-600'
    },
    {
      icon: Mic,
      title: 'Voice Assistant',
      description: 'Multi-language voice control for hands-free farm management.',
      color: 'from-pink-500 to-pink-600'
    }
  ]

  return (
    <section className="py-16 mt-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-block bg-green-100 text-green-800 px-4 py-1 rounded-full text-sm font-semibold mb-4">
            ✨ Smart Features
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Everything You Need for <span className="text-green-600">Smart Farming</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Comprehensive tools and features to help you make data-driven decisions for your farm
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className="bg-white rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 group"
              >
                <div className={`bg-gradient-to-r ${feature.color} rounded-lg p-3 inline-block mb-4 group-hover:animate-bounce`}>
                  <Icon className="text-white" size={24} />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-12 bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-8 text-white">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold">98%</div>
              <div className="text-sm opacity-90">Accuracy Rate</div>
            </div>
            <div>
              <div className="text-3xl font-bold">50K+</div>
              <div className="text-sm opacity-90">Farmers Using</div>
            </div>
            <div>
              <div className="text-3xl font-bold">30%</div>
              <div className="text-sm opacity-90">Water Savings</div>
            </div>
            <div>
              <div className="text-3xl font-bold">24/7</div>
              <div className="text-sm opacity-90">Support</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Features