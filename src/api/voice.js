export const processVoiceCommand = (text) => {
  const commands = {
    soil: ['soil', 'moisture', 'dirt', 'ground'],
    temperature: ['temperature', 'temp', 'heat', 'hot', 'cold'],
    humidity: ['humidity', 'humid', 'moist'],
    water: ['water', 'irrigate', 'irrigation', 'watering'],
    weather: ['weather', 'forecast', 'rain', 'sun', 'cloud', 'wind'],
    crop: ['crop', 'plant', 'grow', 'harvest', 'yield'],
    health: ['health', 'disease', 'pest', 'problem', 'issue']
  }

  const lowerText = text.toLowerCase()
  let detectedCommand = 'unknown'

  for (const [key, values] of Object.entries(commands)) {
    if (values.some(value => lowerText.includes(value))) {
      detectedCommand = key
      break
    }
  }

  return detectedCommand
}