import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import {
  Mic,
  MicOff,
  Pause,
  Volume2,
  Languages,
  Sparkles,
  MessageSquareText,
  Droplets,
  CloudSun,
  Newspaper,
  Leaf,
  Gauge,
  ThermometerSun,
  Wind,
  AlertTriangle,
  Brain,
  BarChart3,
  Activity,
  Siren,
  Sun,
  CloudRain,
  Droplet,
  Thermometer,
  Wind as WindIcon,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  Calendar,
  Clock
} from 'lucide-react'

const FarmerVoice = ({ sensorData, weatherData, marketData, newsData }) => {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [language, setLanguage] = useState('en')
  const [recognition, setRecognition] = useState(null)
  const [speechEngine, setSpeechEngine] = useState(null)
  const [voiceError, setVoiceError] = useState('')
  const [history, setHistory] = useState([])
  const [autoGreeted, setAutoGreeted] = useState(false)
  const [farmHealth, setFarmHealth] = useState(null)
  const [liveData, setLiveData] = useState(null)
  const [aiDecision, setAiDecision] = useState(null)
  const [weatherSummary, setWeatherSummary] = useState(null)
  const [marketPrices, setMarketPrices] = useState(null)
  const [newsItems, setNewsItems] = useState([])
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const refreshInterval = useRef(null)

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧', speechCode: 'en-US', recognitionCode: 'en-US' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳', speechCode: 'hi-IN', recognitionCode: 'hi-IN' },
    { code: 'mr', name: 'Marathi', flag: '🇮🇳', speechCode: 'mr-IN', recognitionCode: 'mr-IN' }
  ]

  const currentLang = useMemo(() => {
    return languages.find(l => l.code === language) || languages[0]
  }, [language])

  // Auto-refresh live data every 15 seconds
  useEffect(() => {
    refreshInterval.current = setInterval(() => {
      if (sensorData) {
        setLiveData({
          ...sensorData,
          timestamp: new Date()
        })
        setLastUpdated(new Date())
        analyzeFarmHealth(sensorData)
      }
    }, 15000)

    return () => {
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current)
      }
    }
  }, [sensorData])

  // Update market prices when data changes
  useEffect(() => {
    if (marketData) {
      setMarketPrices(marketData)
    }
  }, [marketData])

  // Update news when data changes
  useEffect(() => {
    if (newsData && newsData.length > 0) {
      setNewsItems(newsData)
    }
  }, [newsData])

  const getGreeting = () => {
    const hour = new Date().getHours()
    const name = language === 'mr' ? 'शेतकरी निशांत' : language === 'hi' ? 'किसान निशांत' : 'Farmer Nishant'

    if (language === 'hi') {
      if (hour < 12) return `सुप्रभात ${name}. AgriSense AI में आपका स्वागत है. मैं आपकी कैसे मदद कर सकता हूँ?`
      if (hour < 17) return `नमस्कार ${name}. AgriSense AI में आपका स्वागत है. मैं आपकी कैसे मदद कर सकता हूँ?`
      return `शुभ संध्या ${name}. AgriSense AI में आपका स्वागत है. मैं आपकी कैसे मदद कर सकता हूँ?`
    }

    if (language === 'mr') {
      if (hour < 12) return `सुप्रभात ${name}. AgriSense AI मध्ये आपले हार्दिक स्वागत आहे. आज मी आपल्या शेतीसंबंधी मार्गदर्शन कसे करू शकतो?`
      if (hour < 17) return `नमस्कार ${name}. AgriSense AI मध्ये आपले हार्दिक स्वागत आहे. आज मी आपल्या शेतीसंबंधी मार्गदर्शन कसे करू शकतो?`
      return `शुभ संध्याकाळ ${name}. AgriSense AI मध्ये आपले हार्दिक स्वागत आहे. आज मी आपल्या शेतीसंबंधी मार्गदर्शन कसे करू शकतो?`
    }

    if (hour < 12) return `Good Morning ${name}. Welcome to AgriSense AI. How can I help you today?`
    if (hour < 17) return `Good Afternoon ${name}. Welcome to AgriSense AI. How can I help you today?`
    return `Good Evening ${name}. Welcome to AgriSense AI. How can I help you today?`
  }

  const t = (en, hi, mr) => {
    if (language === 'hi') return hi
    if (language === 'mr') return mr
    return en
  }

  // Enhanced farm health analysis with real data
  const analyzeFarmHealth = useCallback((data) => {
    if (!data) return null

    const soil = Number(data.soilMoisture ?? 0)
    const temp = Number(data.temperature ?? 0)
    const hum = Number(data.humidity ?? 0)
    const air = Number(data.airQuality ?? 0)
    const rainProb = weatherData?.rainChance ?? 0

    // Detailed status calculations
    const soilStatus = soil > 3500 ? 'Dry' : soil > 2000 ? 'Moderate' : 'Good'
    const tempStatus = temp >= 35 ? 'High' : temp >= 28 ? 'Ideal' : temp >= 20 ? 'Cool' : 'Cold'
    const humStatus = hum < 40 ? 'Low' : hum >= 80 ? 'High' : 'Good'
    const airStatus = air > 3000 ? 'Poor' : air > 1500 ? 'Moderate' : 'Good'
    const rainStatus = rainProb > 70 ? 'Likely' : rainProb > 40 ? 'Possible' : 'Unlikely'

    // Farm health score: 4 sensors, equal weight (25 points each).
    // Soil sensor is treated as an ADC-style reading where a higher value
    // means drier soil, matching the existing Dry/Moderate/Good thresholds.
    const soilScore = soil <= 1500 ? 25 : soil <= 2500 ? 20 : soil <= 3500 ? 12 : 5
    const tempScore = temp >= 25 && temp <= 32 ? 25 : temp >= 20 && temp <= 35 ? 18 : 8
    const humScore = hum >= 50 && hum <= 70 ? 25 : hum >= 40 && hum <= 80 ? 18 : 8
    const airScore = air <= 1000 ? 25 : air <= 2000 ? 18 : air <= 3000 ? 10 : 5

    const overall = Math.min(100, Math.max(0, Math.round(
      soilScore + tempScore + humScore + airScore
    )))

    // Generate recommendations
    const recommendations = []
    if (soil > 3500) {
      recommendations.push(t(
        'Start irrigation immediately',
        'तुरंत सिंचाई शुरू करें',
        'तात्काळ सिंचन सुरू करा'
      ))
    } else if (soil > 2500 && rainProb > 70) {
      recommendations.push(t(
        'Wait 2 hours before irrigation - rain expected',
        'बारिश की संभावना - 2 घंटे सिंचाई से पहले प्रतीक्षा करें',
        'पावसाची शक्यता - 2 तास सिंचनापूर्वी प्रतीक्षा करा'
      ))
    }

    if (temp > 35) {
      recommendations.push(t(
        'Avoid field work during peak heat hours',
        'तीव्र गर्मी में खेत का काम न करें',
        'तीव्र उष्णतेत शेतात काम करू नका'
      ))
    }

    if (hum > 80 && temp > 25) {
      recommendations.push(t(
        'High humidity detected - monitor for fungal diseases',
        'उच्च आर्द्रता - फफूंद रोगों की निगरानी करें',
        'उच्च आर्द्रता - बुरशीजन्य रोगांचे निरीक्षण करा'
      ))
    }

    if (air > 3000) {
      recommendations.push(t(
        'Avoid spraying pesticides today',
        'आज कीटनाशक छिड़काव से बचें',
        'आज कीटकनाशक फवारणी टाळा'
      ))
    }

    const health = {
      overall,
      soilStatus,
      tempStatus,
      humStatus,
      airStatus,
      rainStatus,
      soil,
      temp,
      hum,
      air,
      rainProb,
      recommendations,
      timestamp: new Date()
    }

    setFarmHealth(health)
    return health
  }, [weatherData, language, t])

  // AI Decision Making
  const makeAIDecision = useCallback((data) => {
    if (!data) return null

    const soil = Number(data.soilMoisture ?? 0)
    const temp = Number(data.temperature ?? 0)
    const hum = Number(data.humidity ?? 0)
    const rainProb = weatherData?.rainChance ?? 0

    let decision = {
      action: '',
      reason: '',
      priority: 'Low',
      timing: 'Now'
    }

    // Complex decision making logic
    if (soil > 3500 && rainProb > 70) {
      decision = {
        action: t(
          'Wait 2 hours before irrigation - rain expected',
          'बारिश की संभावना - 2 घंटे सिंचाई से पहले प्रतीक्षा करें',
          'पावसाची शक्यता - 2 तास सिंचनापूर्वी प्रतीक्षा करा'
        ),
        reason: t(
          'Rain probability is high. Waiting will save water and prevent over-irrigation.',
          'बारिश की संभावना अधिक है। प्रतीक्षा करने से पानी बचेगा और अत्यधिक सिंचाई से बचा जा सकेगा।',
          'पावसाची शक्यता जास्त आहे. प्रतीक्षा केल्याने पाणी वाचेल आणि अति सिंचन टळेल.'
        ),
        priority: 'High',
        timing: 'Wait 2 hours'
      }
    } else if (soil > 3500) {
      decision = {
        action: t(
          'Start irrigation immediately',
          'तुरंत सिंचाई शुरू करें',
          'तात्काळ सिंचन सुरू करा'
        ),
        reason: t(
          'Soil is extremely dry. Immediate irrigation is critical for crop survival.',
          'मिट्टी बहुत सूखी है। फसलों के अस्तित्व के लिए तत्काल सिंचाई महत्वपूर्ण है।',
          'माती खूप कोरडी आहे. पिकांच्या अस्तित्वासाठी तत्काळ सिंचन महत्त्वाचे आहे.'
        ),
        priority: 'Critical',
        timing: 'Immediately'
      }
    } else if (soil > 2500 && temp > 35) {
      decision = {
        action: t(
          'Irrigate in evening hours',
          'शाम के समय सिंचाई करें',
          'संध्याकाळी सिंचन करा'
        ),
        reason: t(
          'High temperature causes water loss. Evening irrigation reduces evaporation.',
          'उच्च तापमान से पानी की हानि होती है। शाम की सिंचाई वाष्पीकरण कम करती है।',
          'उच्च तापमानामुळे पाण्याची हानी होते. संध्याकाळी सिंचनाने बाष्पीभवन कमी होते.'
        ),
        priority: 'Medium',
        timing: 'Evening'
      }
    } else if (hum > 80 && temp > 25) {
      decision = {
        action: t(
          'Monitor for fungal diseases',
          'फफूंद रोगों की निगरानी करें',
          'बुरशीजन्य रोगांचे निरीक्षण करा'
        ),
        reason: t(
          'High humidity and warm temperature create ideal conditions for fungal growth.',
          'उच्च आर्द्रता और गर्म तापमान फफूंद वृद्धि के लिए आदर्श स्थिति बनाते हैं।',
          'उच्च आर्द्रता आणि उष्ण तापमान बुरशीच्या वाढीसाठी आदर्श परिस्थिती निर्माण करते.'
        ),
        priority: 'High',
        timing: 'Monitor daily'
      }
    } else {
      decision = {
        action: t(
          'Farm conditions are optimal',
          'खेत की स्थिति अनुकूल है',
          'शेताची स्थिती अनुकूल आहे'
        ),
        reason: t(
          'All parameters are within optimal range. Continue regular monitoring.',
          'सभी पैरामीटर इष्टतम सीमा में हैं। नियमित निगरानी जारी रखें।',
          'सर्व पॅरामीटर्स इष्टतम श्रेणीत आहेत. नियमित निरीक्षण सुरू ठेवा.'
        ),
        priority: 'Low',
        timing: 'Monitor'
      }
    }

    setAiDecision(decision)
    return decision
  }, [weatherData, language, t])

  // Enhanced Weather Summary with real API data
  const buildWeatherSummary = useCallback(() => {
    if (!weatherData) {
      return t(
        "Weather data is being fetched. Please check back in a moment.",
        'मौसम डेटा लोड हो रहा है। कृपया कुछ देर बाद देखें।',
        'हवामान डेटा लोड होत आहे. कृपया काही क्षणांनंतर पहा.'
      )
    }

    const temp = weatherData.temperature ?? weatherData.temp ?? 'N/A'
    const humidity = weatherData.humidity ?? 'N/A'
    const wind = weatherData.windSpeed ?? weatherData.wind ?? 'N/A'
    const condition = weatherData.condition || weatherData.summary || 'partly cloudy'
    const rainChance = weatherData.rainChance ?? weatherData.rainProbability ?? 0
    const uvIndex = weatherData.uvIndex ?? 'Moderate'

    let advice = ''
    if (rainChance > 70) {
      advice = t(
        'Rain expected in the next few hours. Avoid irrigation today.',
        'अगले कुछ घंटों में बारिश होने की संभावना है। आज सिंचाई न करें।',
        'पुढील काही तासांत पावसाची शक्यता आहे. आज सिंचन करू नका.'
      )
    } else if (temp > 35) {
      advice = t(
        'High temperature detected. Provide shade and irrigate in evening.',
        'उच्च तापमान का पता चला है। छाया प्रदान करें और शाम को सिंचाई करें।',
        'उच्च तापमान आढळले आहे. सावली द्या आणि संध्याकाळी सिंचन करा.'
      )
    } else if (rainChance < 30 && temp > 28) {
      advice = t(
        'Good weather for field activities. Consider applying fertilizers.',
        'खेत की गतिविधियों के लिए अच्छा मौसम। उर्वरक लगाने पर विचार करें।',
        'शेतातील कामांसाठी चांगले हवामान. खतांचा वापर करण्याचा विचार करा.'
      )
    }

    const summary = t(
      `Today's weather is ${condition}. Temperature is ${temp}°C. Humidity is ${humidity}%. Wind speed is ${wind} km/h. Rain chance is ${rainChance}%. UV Index is ${uvIndex}. ${advice}`,
      `आज का मौसम ${condition} है। तापमान ${temp}°C है। आर्द्रता ${humidity}% है। हवा की गति ${wind} km/h है। बारिश की संभावना ${rainChance}% है। UV Index ${uvIndex} है। ${advice}`,
      `आजचे हवामान ${condition} आहे. तापमान ${temp}°C आहे. आर्द्रता ${humidity}% आहे. वाऱ्याचा वेग ${wind} km/h आहे. पावसाची शक्यता ${rainChance}% आहे. UV Index ${uvIndex} आहे. ${advice}`
    )

    setWeatherSummary({ ...weatherData, advice, summary })
    return summary
  }, [weatherData, language, t])

  // Market Price Summary
  const buildMarketSummary = useCallback(() => {
    const defaultPrices = {
      soybean: 5200,
      cotton: 7100,
      onion: 2800,
      tomato: 1600
    }

    const prices = marketData || defaultPrices
    const soy = prices.soybeanPrice ?? prices.soybean ?? defaultPrices.soybean
    const cotton = prices.cottonPrice ?? prices.cotton ?? defaultPrices.cotton
    const onion = prices.onionPrice ?? prices.onion ?? defaultPrices.onion
    const tomato = prices.tomatoPrice ?? prices.tomato ?? defaultPrices.tomato

    return t(
      `Today's market prices: Soybean ₹${soy} per quintal. Cotton ₹${cotton}. Onion ₹${onion}. Tomato ₹${tomato}.`,
      `आज के बाजार भाव: सोयाबीन ₹${soy} प्रति क्विंटल। कपास ₹${cotton}। प्याज ₹${onion}। टमाटर ₹${tomato}।`,
      `आजचे बाजार भाव: सोयाबीन ₹${soy} प्रति क्विंटल. कापूस ₹${cotton}. कांदा ₹${onion}. टोमॅटो ₹${tomato}.`
    )
  }, [marketData, language, t])

  // News Summary
  const buildNewsSummary = useCallback(() => {
    if (newsItems.length > 0) {
      const topNews = newsItems.slice(0, 3)
      return t(
        `Today's agriculture news: ${topNews.join('. ')}.`,
        `आज की कृषि खबरें: ${topNews.join('. ')}।`,
        `आजच्या कृषी बातम्या: ${topNews.join('. ')}.`
      )
    }

    return t(
      'Today\'s agriculture news: Government has increased soybean MSP. Heavy rainfall expected in Maharashtra. New subsidy announced for drip irrigation.',
      'आज की कृषि खबरें: सरकार ने सोयाबीन MSP बढ़ाया है। महाराष्ट्र में भारी बारिश की संभावना है। ड्रिप सिंचाई के लिए नई सब्सिडी घोषित हुई है।',
      'आजच्या कृषी बातम्या: सरकारने सोयाबीनचा MSP वाढवला आहे. महाराष्ट्रात जोरदार पावसाची शक्यता आहे. ठिबक सिंचनासाठी नवीन सबसिडी जाहीर झाली आहे.'
    )
  }, [newsItems, language, t])

  // Process voice commands with improved understanding
  const processVoiceCommand = useCallback((command) => {
    const lowerCommand = command.toLowerCase()
    let reply = ''

    // Check for various commands
    if (lowerCommand.includes('hello') || lowerCommand.includes('hi') || 
        lowerCommand.includes('namaste') || lowerCommand.includes('नमस्ते')) {
      reply = getGreeting()
    }
    else if (lowerCommand.includes('check all sensors') || lowerCommand.includes('check sensors') || lowerCommand.includes('sensor status')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        const sensorSummary = t(
          `Live sensor check completed. Soil moisture is ${health.soil}. Temperature is ${health.temp}°C. Humidity is ${health.hum}%. Air quality is ${health.air}.`,
          `लाइव सेंसर जांच पूरी हो गई है। मिट्टी की नमी ${health.soil} है। तापमान ${health.temp}°C है। आर्द्रता ${health.hum}% है। वायु गुणवत्ता ${health.air} है।`,
          `लाइव्ह सेन्सर तपासणी पूर्ण झाली आहे. मातीतील ओलावा ${health.soil} आहे. तापमान ${health.temp}°C आहे. आर्द्रता ${health.hum}% आहे. हवेची गुणवत्ता ${health.air} आहे.`
        )
        const interpretation = t(
          `Current condition: ${health.soilStatus} soil, ${health.tempStatus.toLowerCase()} temperature, ${health.humStatus.toLowerCase()} humidity, and ${health.airStatus.toLowerCase()} air quality.`,
          `वर्तमान स्थिति: मिट्टी ${health.soilStatus.toLowerCase()} है, तापमान ${health.tempStatus.toLowerCase()} है, आर्द्रता ${health.humStatus.toLowerCase()} है और वायु गुणवत्ता ${health.airStatus.toLowerCase()} है।`,
          `सध्याची स्थिती: माती ${health.soilStatus === 'Dry' ? 'कोरडी' : health.soilStatus === 'Moderate' ? 'मध्यम ओलाव्याची' : 'योग्य ओलाव्याची'} आहे, तापमान ${health.tempStatus === 'High' ? 'जास्त' : health.tempStatus === 'Ideal' ? 'योग्य' : health.tempStatus === 'Cool' ? 'थंड' : 'कमी'} आहे, आर्द्रता ${health.humStatus === 'High' ? 'जास्त' : health.humStatus === 'Low' ? 'कमी' : 'योग्य'} आहे आणि हवेची गुणवत्ता ${health.airStatus === 'Poor' ? 'खराब' : health.airStatus === 'Moderate' ? 'मध्यम' : 'चांगली'} आहे.`
        )
        const action = health.recommendations.length
          ? t(
              `Recommended action: ${health.recommendations.join('. ')}`,
              `शिफारस: ${health.recommendations.join('। ')}`,
              `शिफारस: ${health.recommendations.join('. ')}`
            )
          : t(
              'All four sensor readings are currently within acceptable limits. Continue regular monitoring.',
              'चारों सेंसर की रीडिंग अभी स्वीकार्य सीमा में है। नियमित निगरानी जारी रखें।',
              'चारही सेन्सरची मोजमापे सध्या स्वीकार्य मर्यादेत आहेत. नियमित निरीक्षण सुरू ठेवा.'
            )
        reply = `${sensorSummary} ${interpretation} ${action}`
      } else {
        reply = t(
          'Live sensor data is not available yet. Please check the ThingSpeak connection.',
          'लाइव सेंसर डेटा अभी उपलब्ध नहीं है। कृपया ThingSpeak कनेक्शन जांचें।',
          'लाइव्ह सेन्सर डेटा अद्याप उपलब्ध नाही. कृपया ThingSpeak कनेक्शन तपासा.'
        )
      }
    }
    else if (lowerCommand.includes('farm health') || lowerCommand.includes('health report') || 
             lowerCommand.includes('check all sensors') || lowerCommand.includes('farm status')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        reply = t(
          `Farm Health Report. Overall Health ${health.overall}%. Soil: ${health.soilStatus}. Temperature: ${health.tempStatus}. Humidity: ${health.humStatus}. Air Quality: ${health.airStatus}. Rain: ${health.rainStatus}. ${health.recommendations.join('. ')}`,
          `फार्म हेल्थ रिपोर्ट। कुल स्वास्थ्य ${health.overall}% है। मिट्टी: ${health.soilStatus}। तापमान: ${health.tempStatus}। आर्द्रता: ${health.humStatus}। वायु गुणवत्ता: ${health.airStatus}। बारिश: ${health.rainStatus}। ${health.recommendations.join('. ')}`,
          `शेत आरोग्य अहवाल. एकूण आरोग्य ${health.overall}% आहे. माती: ${health.soilStatus}. तापमान: ${health.tempStatus}. आर्द्रता: ${health.humStatus}. हवेची गुणवत्ता: ${health.airStatus}. पाऊस: ${health.rainStatus}. ${health.recommendations.join('. ')}`
        )
      } else {
        reply = t(
          'No sensor data available. Please check your ThingSpeak connection.',
          'कोई सेंसर डेटा उपलब्ध नहीं है। कृपया ThingSpeak कनेक्शन जांचें।',
          'सेन्सर डेटा उपलब्ध नाही. कृपया ThingSpeak कनेक्शन तपासा.'
        )
      }
    }
    else if (lowerCommand.includes('soil') || lowerCommand.includes('moisture') || 
             lowerCommand.includes('soil moisture')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        reply = t(
          `Current soil moisture is ${health.soil}. Soil is ${health.soilStatus.toLowerCase()}. ${health.soil > 3500 ? 'Immediate irrigation recommended.' : 'Soil moisture is acceptable.'}`,
          `वर्तमान मिट्टी की नमी ${health.soil} है। मिट्टी ${health.soilStatus.toLowerCase()} है। ${health.soil > 3500 ? 'तुरंत सिंचाई की सिफारिश की जाती है।' : 'मिट्टी की नमी ठीक है।'}`,
          `सध्या मातीतील ओलावा ${health.soil} आहे. मातीची स्थिती ${health.soilStatus === 'Dry' ? 'कोरडी' : health.soilStatus === 'Moderate' ? 'मध्यम' : 'योग्य'} आहे. ${health.soil > 3500 ? 'तात्काळ सिंचन करण्याची शिफारस आहे.' : 'मातीतील ओलावा पिकासाठी योग्य आहे.'}`
        )
      } else {
        reply = t(
          'Soil data is not available.',
          'मिट्टी का डेटा उपलब्ध नहीं है।',
          'मातीचा डेटा उपलब्ध नाही.'
        )
      }
    }
    else if (lowerCommand.includes('temperature') || lowerCommand.includes('temp')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        reply = t(
          `Current temperature is ${health.temp}°C. Temperature is ${health.tempStatus.toLowerCase()}. ${health.temp > 35 ? 'Avoid field work during peak heat.' : 'Temperature is suitable for crop growth.'}`,
          `वर्तमान तापमान ${health.temp}°C है। तापमान ${health.tempStatus.toLowerCase()} है। ${health.temp > 35 ? 'तीव्र गर्मी में खेत का काम न करें।' : 'तापमान फसल वृद्धि के लिए उपयुक्त है।'}`,
          `सध्याचे तापमान ${health.temp} अंश सेल्सिअस आहे. तापमान ${health.tempStatus === 'High' ? 'जास्त' : health.tempStatus === 'Ideal' ? 'आदर्श' : health.tempStatus === 'Cool' ? 'थंड' : 'कमी'} आहे. ${health.temp > 35 ? 'तीव्र उष्णतेच्या काळात शेतातील काम टाळा.' : 'सध्याचे तापमान पिकांच्या वाढीसाठी योग्य आहे.'}`
        )
      } else {
        reply = t(
          'Temperature data is not available.',
          'तापमान डेटा उपलब्ध नहीं है।',
          'तापमान डेटा उपलब्ध नाही.'
        )
      }
    }
    else if (lowerCommand.includes('humidity') || lowerCommand.includes('humid')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        reply = t(
          `Current humidity is ${health.hum}%. Humidity is ${health.humStatus.toLowerCase()}. ${health.hum > 80 ? 'High humidity may cause fungal diseases.' : 'Humidity is at optimal levels.'}`,
          `वर्तमान आर्द्रता ${health.hum}% है। आर्द्रता ${health.humStatus.toLowerCase()} है। ${health.hum > 80 ? 'उच्च आर्द्रता फफूंद रोगों का कारण बन सकती है।' : 'आर्द्रता इष्टतम स्तर पर है।'}`,
          `सध्याची हवेतील आर्द्रता ${health.hum} टक्के आहे. आर्द्रतेची पातळी ${health.humStatus === 'High' ? 'जास्त' : health.humStatus === 'Low' ? 'कमी' : 'योग्य'} आहे. ${health.hum > 80 ? 'जास्त आर्द्रतेमुळे बुरशीजन्य रोगांचा धोका वाढू शकतो.' : 'आर्द्रता पिकांसाठी योग्य पातळीवर आहे.'}`
        )
      } else {
        reply = t(
          'Humidity data is not available.',
          'आर्द्रता डेटा उपलब्ध नहीं है।',
          'आर्द्रता डेटा उपलब्ध नाही.'
        )
      }
    }
    else if (lowerCommand.includes('air quality') || lowerCommand.includes('air')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        reply = t(
          `Current air quality is ${health.air}. Air quality is ${health.airStatus.toLowerCase()}. ${health.air > 3000 ? 'Avoid spraying pesticides today.' : 'Air quality is good for farming activities.'}`,
          `वर्तमान वायु गुणवत्ता ${health.air} है। वायु गुणवत्ता ${health.airStatus.toLowerCase()} है। ${health.air > 3000 ? 'आज कीटनाशक छिड़काव से बचें।' : 'वायु गुणवत्ता खेती के कार्यों के लिए अच्छी है।'}`,
          `सध्याची हवेची गुणवत्ता ${health.air} आहे. हवेची गुणवत्ता ${health.airStatus === 'Poor' ? 'खराब' : health.airStatus === 'Moderate' ? 'मध्यम' : 'चांगली'} आहे. ${health.air > 3000 ? 'आज कीटकनाशकांची फवारणी टाळा.' : 'हवेची गुणवत्ता शेतीच्या कामांसाठी योग्य आहे.'}`
        )
      } else {
        reply = t(
          'Air quality data is not available.',
          'वायु गुणवत्ता डेटा उपलब्ध नहीं है।',
          'हवेची गुणवत्ता डेटा उपलब्ध नाही.'
        )
      }
    }
    else if (lowerCommand.includes('weather') || lowerCommand.includes('rain forecast') || 
             lowerCommand.includes('today\'s weather') || lowerCommand.includes('forecast')) {
      reply = buildWeatherSummary()
    }
    else if (lowerCommand.includes('market') || lowerCommand.includes('price') || 
             lowerCommand.includes('market price') || lowerCommand.includes('rates')) {
      reply = buildMarketSummary()
    }
    else if (lowerCommand.includes('news') || lowerCommand.includes('today\'s news') || 
             lowerCommand.includes('agriculture news') || lowerCommand.includes('latest news')) {
      reply = buildNewsSummary()
    }
    else if (lowerCommand.includes('disease') || lowerCommand.includes('disease prediction') || 
             lowerCommand.includes('disease risk')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health && health.hum > 80) {
        reply = t(
          'High humidity and temperature detected. There is a moderate risk of fungal diseases. Inspect leaves every morning and apply fungicide if symptoms appear.',
          'उच्च आर्द्रता और तापमान का पता चला है। फफूंद रोगों का मध्यम जोखिम है। हर सुबह पत्तियों की जांच करें और लक्षण दिखने पर कवकनाशी लगाएं।',
          'उच्च आर्द्रता आणि तापमान आढळले आहे. बुरशीजन्य रोगांचा मध्यम धोका आहे. दर सकाळी पानांची तपासणी करा आणि लक्षणे दिसल्यास बुरशीनाशक लावा.'
        )
      } else {
        reply = t(
          'Disease risk is currently low. Continue regular monitoring of your crops.',
          'रोग का जोखिम अभी कम है। अपनी फसलों की नियमित निगरानी जारी रखें।',
          'रोगाचा धोका सध्या कमी आहे. आपल्या पिकांचे नियमित निरीक्षण सुरू ठेवा.'
        )
      }
    }
    else if (lowerCommand.includes('fertilizer') || lowerCommand.includes('fertilizer advice')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health && health.soilStatus !== 'Dry') {
        reply = t(
          'Based on current soil conditions, apply nitrogen fertilizer after irrigation. For best results, use a balanced NPK ratio according to your crop type.',
          'वर्तमान मिट्टी की स्थिति के आधार पर, सिंचाई के बाद नाइट्रोजन उर्वरक लगाएं। सर्वोत्तम परिणामों के लिए, अपनी फसल के प्रकार के अनुसार संतुलित NPK अनुपात का उपयोग करें।',
          'सध्याच्या मातीच्या स्थितीनुसार, सिंचनानंतर नायट्रोजन खत लावा. सर्वोत्तम परिणामांसाठी, आपल्या पिकाच्या प्रकारानुसार संतुलित NPK गुणोत्तर वापरा.'
        )
      } else {
        reply = t(
          'Soil is dry. Apply irrigation first, then apply fertilizer 24 hours later.',
          'मिट्टी सूखी है। पहले सिंचाई करें, फिर 24 घंटे बाद उर्वरक लगाएं।',
          'माती कोरडी आहे. प्रथम सिंचन करा, नंतर 24 तासांनंतर खत लावा.'
        )
      }
    }
    else if (lowerCommand.includes('water requirement') || lowerCommand.includes('water need')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        const need = health.soil > 3500 ? 'High' : health.soil > 2500 ? 'Medium' : 'Low'
        reply = t(
          `Current water requirement is ${need}. ${need === 'High' ? 'Irrigation is urgently needed.' : need === 'Medium' ? 'Monitor moisture levels closely.' : 'Water levels are adequate.'}`,
          `वर्तमान पानी की आवश्यकता ${need} है। ${need === 'High' ? 'सिंचाई की तत्काल आवश्यकता है।' : need === 'Medium' ? 'नमी के स्तर की बारीकी से निगरानी करें।' : 'पानी का स्तर पर्याप्त है।'}`,
          `सध्याची पाण्याची गरज ${need} आहे. ${need === 'High' ? 'सिंचनाची तात्काळ गरज आहे.' : need === 'Medium' ? 'आर्द्रता पातळीचे बारकाईने निरीक्षण करा.' : 'पाण्याची पातळी पुरेशी आहे.'}`
        )
      }
    }
    else if (lowerCommand.includes('crop recommendation') || lowerCommand.includes('crop advice')) {
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        if (health.temp >= 25 && health.temp <= 32 && health.hum >= 50 && health.hum <= 80) {
          reply = t(
            'Based on current conditions, Rice is recommended. Cotton is also suitable for this region.',
            'वर्तमान स्थितियों के आधार पर, धान की सिफारिश की जाती है। इस क्षेत्र के लिए कपास भी उपयुक्त है।',
            'सध्याच्या परिस्थितीनुसार, भाताची शिफारस केली जाते. या प्रदेशासाठी कापूसही योग्य आहे.'
          )
        } else if (health.temp > 32 && health.hum < 50) {
          reply = t(
            'Current conditions favor drought-tolerant crops like Cotton and Pearl Millet.',
            'वर्तमान स्थितियां कपास और बाजरा जैसी सूखा-सहनशील फसलों के लिए अनुकूल हैं।',
            'सध्याची परिस्थिती कापूस आणि बाजरी सारख्या दुष्काळ-सहनशील पिकांसाठी अनुकूल आहे.'
          )
        } else {
          reply = t(
            'Soybean and Groundnut are good options for current conditions.',
            'सोयाबीन और मूंगफली वर्तमान स्थितियों के लिए अच्छे विकल्प हैं।',
            'सोयाबीन आणि शेंगदाणा सध्याच्या परिस्थितीसाठी चांगले पर्याय आहेत.'
          )
        }
      }
    }
    else if (lowerCommand.includes('motor') && lowerCommand.includes('start')) {
      reply = t(
        'Starting motor. Please connect this command to your backend motor control API for actual operation.',
        'मोटर शुरू की जा रही है। कृपया इस कमांड को अपने backend motor control API से जोड़ें।',
        'मोटर सुरू करत आहे. कृपया ही कमांड तुमच्या backend motor control API शी जोडा.'
      )
    }
    else if (lowerCommand.includes('motor') && lowerCommand.includes('stop')) {
      reply = t(
        'Stopping motor. Please connect this command to your backend motor control API for actual operation.',
        'मोटर बंद की जा रही है। कृपया इस कमांड को अपने backend motor control API से जोड़ें।',
        'मोटर थांबवत आहे. कृपया ही कमांड तुमच्या backend motor control API शी जोडा.'
      )
    }
    else if (lowerCommand.includes('scheme') || lowerCommand.includes('government scheme') || 
             lowerCommand.includes('subsidy')) {
      reply = t(
        'Recent government schemes include: PM Kisan Samman Nidhi, Crop Insurance Scheme, and Drip Irrigation Subsidy. Visit your nearest agriculture office for more details.',
        'हाल की सरकारी योजनाओं में शामिल हैं: PM किसान सम्मान निधि, फसल बीमा योजना, और ड्रिप सिंचाई सब्सिडी। अधिक जानकारी के लिए अपने निकटतम कृषि कार्यालय पर जाएं।',
        'अलीकडील सरकारी योजनांमध्ये समाविष्ट आहेत: PM किसान सम्मान निधी, पीक विमा योजना, आणि ठिबक सिंचन सबसिडी. अधिक माहितीसाठी तुमच्या जवळच्या कृषी कार्यालयात भेट द्या.'
      )
    }
    else if (lowerCommand.includes('tip') || lowerCommand.includes('farming tip') || 
             lowerCommand.includes('today\'s tip')) {
      const tips = [
        t('Water crops early morning to reduce evaporation.', 'पानी के वाष्पीकरण को कम करने के लिए सुबह जल्दी फसलों को पानी दें।', 'बाष्पीभवन कमी करण्यासाठी सकाळी लवकर पिकांना पाणी द्या.'),
        t('Test soil pH before applying any fertilizer.', 'कोई भी उर्वरक लगाने से पहले मिट्टी का pH परीक्षण करें।', 'कोणतेही खत लावण्यापूर्वी मातीची pH तपासा.'),
        t('Use drip irrigation to save up to 40% water.', '40% तक पानी बचाने के लिए ड्रिप सिंचाई का उपयोग करें।', '40% पर्यंत पाणी वाचवण्यासाठी ठिबक सिंचन वापरा.'),
        t('Inspect leaves weekly for pest detection.', 'कीटों का पता लगाने के लिए साप्ताहिक पत्तियों का निरीक्षण करें।', 'किडी शोधण्यासाठी साप्ताहिक पानांची तपासणी करा.'),
        t('Maintain crop rotation for soil health.', 'मिट्टी के स्वास्थ्य के लिए फसल चक्र बनाए रखें।', 'मातीच्या आरोग्यासाठी पीक फेरपालट करा.')
      ]
      reply = tips[Math.floor(Math.random() * tips.length)]
    }
    else if (lowerCommand.includes('help')) {
      reply = t(
        'I can help you with: Farm Health, Soil Moisture, Temperature, Humidity, Air Quality, Weather Forecast, Market Prices, Agriculture News, Disease Prediction, Fertilizer Advice, Water Requirement, Crop Recommendation, Motor Control, Government Schemes, and Farming Tips. Just ask me anything!',
        'मैं आपकी इसमें मदद कर सकता हूँ: खेत की सेहत, मिट्टी की नमी, तापमान, आर्द्रता, वायु गुणवत्ता, मौसम पूर्वानुमान, बाजार मूल्य, कृषि समाचार, रोग भविष्यवाणी, उर्वरक सलाह, पानी की आवश्यकता, फसल अनुशंसा, मोटर नियंत्रण, सरकारी योजनाएं, और कृषि टिप्स। बस मुझसे कुछ भी पूछें!',
        'मी आपल्याला शेताचे आरोग्य, मातीतील ओलावा, तापमान, आर्द्रता, हवेची गुणवत्ता, हवामानाचा अंदाज, बाजारभाव, कृषी बातम्या, रोगांचा धोका, खत व्यवस्थापन, पाण्याची गरज, पीक निवड, मोटर नियंत्रण, सरकारी योजना आणि शेतीविषयक मार्गदर्शन याबाबत माहिती देऊ शकतो. कृपया आपला प्रश्न विचारा.'
      )
    }
    else {
      // Default: Farm health analysis
      const health = farmHealth || analyzeFarmHealth(sensorData)
      if (health) {
        reply = t(
          `Here's your farm update: Health ${health.overall}%. Soil: ${health.soilStatus}. Temp: ${health.tempStatus}. ${health.recommendations.join('. ')}`,
          `यह है आपके खेत का अपडेट: स्वास्थ्य ${health.overall}%। मिट्टी: ${health.soilStatus}। तापमान: ${health.tempStatus}। ${health.recommendations.join('. ')}`,
          `हा आहे तुमच्या शेताचा अपडेट: आरोग्य ${health.overall}%. माती: ${health.soilStatus}. तापमान: ${health.tempStatus}. ${health.recommendations.join('. ')}`
        )
      } else {
        reply = getGreeting()
      }
    }

    setResponse(reply)
    pushHistory(command, reply)
    speakReply(reply)
  }, [language, t, farmHealth, sensorData, analyzeFarmHealth, buildWeatherSummary, buildMarketSummary, buildNewsSummary, getGreeting])

  // Speak using the best installed voice for the selected language.
  // For Marathi, the browser must provide an actual mr-IN TTS voice.
  const speakReply = useCallback((text) => {
    if (!speechEngine || !text) return

    speechEngine.cancel()
    setVoiceError('')

    const voices = speechEngine.getVoices ? speechEngine.getVoices() : []
    const wanted = currentLang.speechCode.toLowerCase()

    let voice = voices.find((v) => (v.lang || '').toLowerCase() === wanted)
    if (!voice) {
      voice = voices.find((v) => (v.lang || '').toLowerCase().startsWith(wanted.split('-')[0] + '-'))
    }
    if (!voice && language === 'mr') {
      voice = voices.find((v) => {
        const lang = (v.lang || '').toLowerCase()
        const name = (v.name || '').toLowerCase()
        return lang.includes('mr') || name.includes('marathi')
      })
    }
    if (!voice && language === 'hi') {
      voice = voices.find((v) => (v.lang || '').toLowerCase().startsWith('hi'))
    }

    if (!voice && language === 'mr') {
      setVoiceError(
        'मराठी TTS आवाज उपलब्ध नाही. AI उत्तर मराठीत आहे, पण बोलण्यासाठी डिव्हाइसवर Marathi (mr-IN) voice किंवा cloud Marathi TTS जोडणे आवश्यक आहे.'
      )
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = currentLang.speechCode
    utterance.voice = voice || null
    utterance.rate = language === 'mr' ? 0.84 : language === 'hi' ? 0.90 : 1.0
    utterance.pitch = language === 'mr' ? 0.95 : 1
    utterance.volume = 1
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event)
      setIsSpeaking(false)
      if (language === 'mr') {
        setVoiceError('मराठी आवाज वाजवता आला नाही. कृपया Marathi TTS voice उपलब्ध आहे का ते तपासा.')
      }
    }
    speechEngine.speak(utterance)
  }, [speechEngine, currentLang, language])



  const pushHistory = (userText, aiText) => {
    setHistory((prev) => [
      { id: Date.now() + Math.random(), userText, aiText },
      ...prev
    ].slice(0, 8))
  }

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition
      const recognitionInstance = new SpeechRecognition()
      recognitionInstance.continuous = false
      recognitionInstance.interimResults = true
      recognitionInstance.lang = currentLang.recognitionCode

      recognitionInstance.onresult = (event) => {
        const spoken = Array.from(event.results).map((r) => r[0].transcript).join('')
        setTranscript(spoken)
        if (event.results[event.results.length - 1].isFinal) {
          processVoiceCommand(spoken)
        }
      }

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
        if (event.error === 'not-allowed') {
          setResponse(t(
            'Please allow microphone access to use voice commands.',
            'वॉयस कमांड का उपयोग करने के लिए माइक्रोफोन एक्सेस की अनुमति दें।',
            'व्हॉइस कमांड वापरण्यासाठी मायक्रोफोन एक्सेसला परवानगी द्या.'
          ))
        }
      }

      recognitionInstance.onend = () => setIsListening(false)
      setRecognition(recognitionInstance)
    } else {
      setResponse(t(
        'Your browser does not support voice recognition. Please use Chrome or Edge.',
        'आपका ब्राउज़र वॉयस रिकग्निशन का समर्थन नहीं करता है। कृपया Chrome या Edge का उपयोग करें।',
        'तुमचा ब्राउझर व्हॉइस रेकग्निशनला समर्थन देत नाही. कृपया Chrome किंवा Edge वापरा.'
      ))
    }

    if ('speechSynthesis' in window) {
      const synth = window.speechSynthesis
      setSpeechEngine(synth)

      // Voices can load asynchronously (especially Chrome/Safari).
      // Wait for voiceschanged so Marathi can be selected correctly.
      const loadVoices = () => {
        const available = synth.getVoices()
        console.log(
          'Available speech voices:',
          available.map((voice) => `${voice.name} [${voice.lang}]`)
        )
      }

      loadVoices()
      synth.addEventListener?.('voiceschanged', loadVoices)

      return () => {
        synth.removeEventListener?.('voiceschanged', loadVoices)
      }
    }
  }, [currentLang.recognitionCode, processVoiceCommand, t])

  // Update recognition language when changed
  useEffect(() => {
    if (recognition) {
      recognition.lang = currentLang.recognitionCode
    }
  }, [recognition, currentLang.recognitionCode])

  // Auto greet on load
  useEffect(() => {
    if (!autoGreeted && speechEngine) {
      const welcome = getGreeting()
      setResponse(welcome)
      setTimeout(() => {
        speakReply(welcome)
        setAutoGreeted(true)
      }, 500)
    }
  }, [speechEngine, autoGreeted, language, getGreeting])

  // Analyze farm health on sensor data change
  useEffect(() => {
    if (sensorData) {
      analyzeFarmHealth(sensorData)
      makeAIDecision(sensorData)
    }
  }, [sensorData, analyzeFarmHealth, makeAIDecision])

  const toggleListening = () => {
    if (!recognition) {
      setResponse(t(
        'Voice recognition is not supported in this browser.',
        'इस ब्राउज़र में वॉयस रिकग्निशन समर्थित नहीं है।',
        'या ब्राउझरमध्ये व्हॉइस रेकग्निशन समर्थित नाही.'
      ))
      return
    }
    
    if (isListening) {
      recognition.stop()
      setIsListening(false)
    } else {
      recognition.start()
      setIsListening(true)
      setTranscript(t('Listening...', 'सुन रहा हूँ...', 'ऐकत आहे...'))
    }
  }

  const stopSpeaking = () => {
    if (speechEngine) {
      speechEngine.cancel()
      setIsSpeaking(false)
    }
  }

  const health = farmHealth
  const decision = aiDecision

  const scoreLabel = !health ? 'No Data' : 
    health.overall >= 80 ? 'Healthy' : 
    health.overall >= 60 ? 'Good' : 
    health.overall >= 40 ? 'Alert' : 'Critical'

  const quickButtons = [
    { label: t('Check Sensors', 'सेंसर जांचें', 'सेन्सर तपासा'), cmd: 'check all sensors' },
    { label: t('Farm Health', 'खेत की सेहत', 'शेत आरोग्य'), cmd: 'farm health' },
    { label: t('Weather', 'मौसम', 'हवामान'), cmd: 'weather' },
    { label: t('Market Price', 'बाजार भाव', 'बाजार भाव'), cmd: 'market price' },
    { label: t('News', 'खबरें', 'बातम्या'), cmd: 'news' },
    { label: t('Help', 'मदद', 'मदत'), cmd: 'help' }
  ]

  return (
    <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-slate-950 text-white shadow-2xl">
      <div className="border-b border-white/10 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-6 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              {t('Ready', 'तैयार', 'तयार')}
            </div>
            <h2 className="text-2xl font-bold">🎤 {t('Farmer AI Assistant', 'किसान AI सहायक', 'शेतकरी AI सहाय्यक')}</h2>
            <p className="mt-1 text-sm text-slate-300">
              {t('Natural voice conversation, live farm health, weather, market price, and alerts.', 
                 'प्राकृतिक वॉयस संवाद, लाइव फार्म हेल्थ, मौसम, बाजार भाव, और अलर्ट।',
                 'नैसर्गिक व्हॉइस संवाद, लाइव शेत आरोग्य, हवामान, बाजार भाव, आणि अलर्ट.')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
            <div className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm ${isListening ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
              <span className={`h-2 w-2 rounded-full ${isListening ? 'bg-red-400 animate-pulse' : 'bg-emerald-400'}`}></span>
              {isListening ? t('Listening...', 'सुन रहा हूँ...', 'ऐकत आहे...') : t('Ready', 'तैयार', 'तयार')}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-6 xl:grid-cols-3">
        <div className="rounded-2xl bg-white/5 p-5 xl:col-span-2">
          <div className="mb-4 flex items-center gap-2 text-slate-300">
            <MessageSquareText size={18} />
            <span className="text-sm">{t('Conversation', 'संवाद', 'संवाद')}</span>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <p className="mb-2 text-xs uppercase tracking-wide text-slate-400">{t('You Said', 'आपने कहा', 'तुम्ही म्हणालात')}</p>
              <p className="text-lg">{transcript || t('Ask me anything about your farm.', 'अपने खेत के बारे में कुछ भी पूछें।', 'तुमच्या शेताबद्दल काहीही विचारा.')}</p>
            </div>

            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
              <p className="mb-2 text-xs uppercase tracking-wide text-emerald-300">{t('AI Answer', 'AI उत्तर', 'AI उत्तर')}</p>
              <p className="text-lg">{response || getGreeting()}</p>
              {voiceError && language === 'mr' && (
                <p className="mt-3 rounded-xl border border-yellow-400/20 bg-yellow-400/10 p-3 text-sm text-yellow-200">
                  🎙️ {voiceError}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={toggleListening}
              className={`flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition hover:scale-105 ${
                isListening ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              {isListening ? t('Stop', 'रोकें', 'थांबवा') : t('Speak', 'बोलें', 'बोला')}
            </button>

            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="flex items-center gap-2 rounded-full bg-yellow-600 px-5 py-3 font-semibold transition hover:bg-yellow-700"
              >
                <Pause size={18} />
                {t('Stop Voice', 'वॉयस रोकें', 'व्हॉइस थांबवा')}
              </button>
            )}

            <button
              onClick={() => {
                setTranscript('')
                setResponse(getGreeting())
                speakReply(getGreeting())
              }}
              className="rounded-full bg-white/10 px-5 py-3 font-semibold transition hover:bg-white/15"
            >
              {t('Clear', 'साफ करें', 'साफ करा')}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {quickButtons.map((btn) => (
              <button
                key={btn.label}
                onClick={() => {
                  setTranscript(btn.label)
                  processVoiceCommand(btn.cmd)
                }}
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-sm transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-300">
                <Brain size={18} />
                <span className="text-sm">{t('Farm Health', 'खेत की सेहत', 'शेत आरोग्य')}</span>
              </div>
              <RefreshCw 
                size={16} 
                className="text-slate-400 hover:text-white cursor-pointer transition"
                onClick={() => sensorData && analyzeFarmHealth(sensorData)}
              />
            </div>
            <div className="text-4xl font-bold">{health ? `${health.overall}%` : '—'}</div>
            <p className={`mt-1 text-sm ${health?.overall >= 80 ? 'text-emerald-400' : health?.overall >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
              {scoreLabel}
            </p>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  health?.overall >= 80 ? 'bg-emerald-500' : 
                  health?.overall >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${health ? health.overall : 0}%` }}
              />
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">{t('Water Need', 'पानी की जरूरत', 'पाण्याची गरज')}</span>
                <span className={health?.soilStatus === 'Dry' ? 'text-red-400' : 'text-emerald-400'}>
                  {health?.soilStatus === 'Dry' ? t('High', 'अधिक', 'जास्त') : t('Low', 'कम', 'कमी')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('Disease Risk', 'रोग जोखिम', 'रोग धोका')}</span>
                <span className={health?.humStatus === 'High' ? 'text-yellow-400' : 'text-emerald-400'}>
                  {health?.humStatus === 'High' ? t('Medium', 'मध्यम', 'मध्यम') : t('Low', 'कम', 'कमी')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('Rain', 'बारिश', 'पाऊस')}</span>
                <span className={health?.rainStatus === 'Likely' ? 'text-blue-400' : 'text-slate-400'}>
                  {health?.rainStatus || t('Unknown', 'अज्ञात', 'अज्ञात')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('Last Updated', 'अंतिम अपडेट', 'शेवटचा अपडेट')}</span>
                <span className="text-xs text-slate-400">
                  {lastUpdated.toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white/5 p-5">
            <div className="mb-3 flex items-center gap-2 text-slate-300">
              <AlertTriangle size={18} />
              <span className="text-sm">{t('AI Decision', 'AI निर्णय', 'AI निर्णय')}</span>
            </div>
            {decision ? (
              <div className="space-y-2">
                <p className="font-semibold text-emerald-400">{decision.action}</p>
                <p className="text-xs text-slate-400">{decision.reason}</p>
                <div className="flex gap-2 text-xs">
                  <span className={`px-2 py-1 rounded-full ${
                    decision.priority === 'Critical' ? 'bg-red-500/20 text-red-400' :
                    decision.priority === 'High' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {t('Priority', 'प्राथमिकता', 'प्राधान्य')}: {decision.priority}
                  </span>
                  <span className="px-2 py-1 rounded-full bg-blue-500/20 text-blue-400">
                    {t('Timing', 'समय', 'वेळ')}: {decision.timing}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">{t('Analyzing farm data...', 'खेत डेटा का विश्लेषण...', 'शेत डेटाचे विश्लेषण...')}</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-slate-900/70 px-6 py-4">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 text-xs text-slate-400">
            <span className="rounded-full bg-white/5 px-3 py-1 flex items-center gap-1">
              <Newspaper size={12} /> {t('News', 'खबरें', 'बातम्या')}
            </span>
            <span className="rounded-full bg-white/5 px-3 py-1 flex items-center gap-1">
              <Leaf size={12} /> {t('Tip', 'टिप', 'टीप')}
            </span>
            <span className="rounded-full bg-white/5 px-3 py-1 flex items-center gap-1">
              <CloudSun size={12} /> {t('Weather', 'मौसम', 'हवामान')}
            </span>
            <span className="rounded-full bg-white/5 px-3 py-1 flex items-center gap-1">
              <TrendingUp size={12} /> {t('Market', 'बाजार', 'बाजार')}
            </span>
            <span className="rounded-full bg-white/5 px-3 py-1 flex items-center gap-1">
              <Activity size={12} /> {t('Motor', 'मोटर', 'मोटर')}
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {history.length ? (
              history.map((item) => (
                <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">👨 {t('Farmer', 'किसान', 'शेतकरी')}</p>
                  <p className="mb-3 text-sm">{item.userText}</p>
                  <p className="text-xs uppercase tracking-wide text-emerald-300">🤖 AI</p>
                  <p className="text-sm text-slate-200">{item.aiText}</p>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300 md:col-span-2">
                {t('Conversation history will appear here after you speak.', 
                   'बोलने के बाद संवाद इतिहास यहाँ दिखाई देगा।',
                   'बोलल्यानंतर संवाद इतिहास इथे दिसेल.')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FarmerVoice
