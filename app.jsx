const { useState, useEffect, useRef } = React;

// MQTT Configuration
const MQTT_BROKER = "wss://broker.hivemq.com:8884/mqtt";
const TOPIC_STATUS = "rumah/tirai/status";
const TOPIC_RAIN = "rumah/tirai/hujan";
const TOPIC_COMMAND = "rumah/tirai/perintah";

// --- SUB-COMPONENT: ICON MANAGER ---
const Icon = ({ name, size = 24, color = "currentColor", className = "" }) => {
    const icons = {
        sun: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></svg>,
        moon: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>,
        cloudRain: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" /><path d="M16 14v6" /><path d="M8 14v6" /><path d="M12 16v6" /></svg>,
        settings: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>,
        power: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2v10" /><path d="M18.4 6.6a9 9 0 1 1-12.77.04" /></svg>,
        shirt: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" /></svg>,
        arrowRight: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>,
        arrowLeft: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>,
        alert: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>,
        wifi: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M1.42 9a16 16 0 0 1 21.16 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></svg>,
        cloud: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17.5 19c0-1.7-1.3-3-3-3h-1.1c-.1-2.9-2.5-5.2-5.4-5.2-2.4 0-4.5 1.7-5.1 4-2.1.3-3.7 2.1-3.7 4.2 0 2.3 1.9 4.2 4.2 4.2h9.8c2.4 0 4.3-1.9 4.3-4.2Z" /></svg>,
        gear: <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
    };
    return icons[name] || null;
};

// --- MAIN COMPONENT: APP ---
const App = () => {
    // -- STATES --
    const [position, setPosition] = useState(0);
    const [isRaining, setIsRaining] = useState(false);
    const [isSunny, setIsSunny] = useState(true);
    const [mode, setMode] = useState('AUTO');
    const [motorSpeed, setMotorSpeed] = useState(50);
    const [motorStatus, setMotorStatus] = useState('IDLE');
    const [logs, setLogs] = useState([]);
    
    // MQTT States
    const [mqttConnected, setMqttConnected] = useState(false);
    const [mqttClient, setMqttClient] = useState(null);
    const [realRainData, setRealRainData] = useState({
        isRaining: false,
        mainSensor: 0,
        aux1Sensor: 0,
        aux2Sensor: 0
    });
    const [coverState, setCoverState] = useState('hold');
    const [limitOpen, setLimitOpen] = useState(false);
    
    // State untuk Dark Mode
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const saved = window.localStorage?.getItem('theme');
        return saved === 'dark';
    });
    
    const motorInterval = useRef(null);
    
    // State untuk mencegah race condition saat toggle mode
    const pendingModeChange = useRef(null);
    const modeChangeTimeout = useRef(null);

    // -- EFFECTS --
    // MQTT Connection Effect
    useEffect(() => {
        // Pastikan mqtt library sudah loaded
        if (typeof mqtt !== 'undefined') {
            initMQTT();
        } else {
            addLog("Menunggu MQTT library...");
            const checkMqtt = setInterval(() => {
                if (typeof mqtt !== 'undefined') {
                    clearInterval(checkMqtt);
                    initMQTT();
                }
            }, 100);
        }
        
        return () => {
            if (mqttClient) {
                mqttClient.end();
            }
            // Cleanup timeouts
            if (modeChangeTimeout.current) {
                clearTimeout(modeChangeTimeout.current);
            }
        };
    }, []);

    const initMQTT = () => {
        try {
            addLog("Menghubungkan ke broker MQTT...");
            const client = mqtt.connect(MQTT_BROKER, {
                clientId: 'web_dashboard_' + Math.random().toString(16).substr(2, 8),
                clean: true,
                reconnectPeriod: 5000,
            });

            client.on('connect', () => {
                setMqttConnected(true);
                addLog("✓ Terhubung ke HiveMQ broker");
                
                // Subscribe to topics
                client.subscribe(TOPIC_STATUS, (err) => {
                    if (!err) addLog("✓ Subscribe: " + TOPIC_STATUS);
                });
                client.subscribe(TOPIC_RAIN, (err) => {
                    if (!err) addLog("✓ Subscribe: " + TOPIC_RAIN);
                });
            });

            client.on('message', (topic, message) => {
                try {
                    const data = JSON.parse(message.toString());
                    if (topic === TOPIC_STATUS) {
                        handleStatusMessage(data);
                    } else if (topic === TOPIC_RAIN) {
                        handleRainMessage(data);
                    }
                } catch (e) {
                    console.error("Error parsing MQTT message:", e);
                }
            });

            client.on('error', (err) => {
                addLog("✗ MQTT Error: " + err.message);
                setMqttConnected(false);
            });

            client.on('close', () => {
                setMqttConnected(false);
                addLog("✗ MQTT Disconnected");
            });

            client.on('reconnect', () => {
                addLog("⟳ Reconnecting to MQTT...");
            });

            setMqttClient(client);
        } catch (error) {
            addLog("✗ MQTT init error: " + error.message);
        }
    };

    const handleStatusMessage = (data) => {
        // Jika ada pending mode change, abaikan update mode dari ESP32 untuk sementara
        if (pendingModeChange.current !== null) {
            // Hanya update state dan position, skip mode update
            if (data.state) {
                setCoverState(data.state);
                const stateMap = {
                    'opened': 'IDLE',
                    'closed': 'IDLE',
                    'opening': 'EXTENDING',
                    'closing': 'RETRACTING',
                    'hold': 'IDLE'
                };
                setMotorStatus(stateMap[data.state] || 'IDLE');
            }
            if (typeof data.position === 'number') {
                setPosition(data.position);
            }
            if (typeof data.limitOpen === 'boolean') {
                setLimitOpen(data.limitOpen);
            }
            return;
        }

        // Normal update: terima semua data termasuk mode
        if (data.mode) {
            setMode(data.mode.toUpperCase());
        }
        if (data.state) {
            setCoverState(data.state);
            const stateMap = {
                'opened': 'IDLE',
                'closed': 'IDLE',
                'opening': 'EXTENDING',
                'closing': 'RETRACTING',
                'hold': 'IDLE'
            };
            setMotorStatus(stateMap[data.state] || 'IDLE');
        }
        if (typeof data.position === 'number') {
            setPosition(data.position);
        }
        if (typeof data.limitOpen === 'boolean') {
            setLimitOpen(data.limitOpen);
        }
    };

    const handleRainMessage = (data) => {
        setRealRainData({
            isRaining: data.isRaining || false,
            mainSensor: data.mainSensor || 0,
            aux1Sensor: data.aux1Sensor || 0,
            aux2Sensor: data.aux2Sensor || 0
        });
        
        // Update rain status for visualization
        setIsRaining(data.isRaining || false);
        
        // If not raining, consider it sunny (simplified logic)
        if (!data.isRaining) {
            setIsSunny(true);
        } else {
            setIsSunny(false);
        }
    };

    const sendMQTTCommand = (command) => {
        if (mqttClient && mqttConnected) {
            mqttClient.publish(TOPIC_COMMAND, command);
            addLog("→ Mengirim: " + command);
        } else {
            addLog("✗ MQTT tidak terhubung!");
        }
    };

    useEffect(() => {
        if (window.localStorage) {
            window.localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        }
    }, [isDarkMode]);

    const addLog = (msg) => {
        const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 9)]);
    };

    // Logika Motor (untuk simulasi visual saja, tidak mengirim command)
    useEffect(() => {
        if (motorStatus === 'IDLE') {
            clearInterval(motorInterval.current);
            return;
        }
        
        const step = motorSpeed / 10;
        motorInterval.current = setInterval(() => {
            setPosition(prev => {
                let nextPos = prev;
                if (motorStatus === 'EXTENDING') nextPos = Math.min(prev + step, 100);
                else if (motorStatus === 'RETRACTING') nextPos = Math.max(prev - step, 0);
                
                if (nextPos === 100 && motorStatus === 'EXTENDING') {
                    setMotorStatus('IDLE');
                } else if (nextPos === 0 && motorStatus === 'RETRACTING') {
                    setMotorStatus('IDLE');
                }
                
                return nextPos;
            });
        }, 100);
        
        return () => clearInterval(motorInterval.current);
    }, [motorStatus, motorSpeed]);

    // -- HANDLERS --
    const handleManualExtend = () => {
        if (mode !== 'AUTO') {
            sendMQTTCommand('BUKA');
            addLog("Manual: Mengeluarkan...");
        }
    };

    const handleManualRetract = () => {
        if (mode !== 'AUTO') {
            sendMQTTCommand('TUTUP');
            addLog("Manual: Menarik...");
        }
    };

    const handleStop = () => {
        sendMQTTCommand('STOP');
        setMotorStatus('IDLE');
        addLog("Manual: Berhenti");
    };

    const handleJog = (amount) => {
        if (mode === 'AUTO') return;
        setPosition(prev => {
            const newPos = Math.max(0, Math.min(100, prev + amount));
            addLog(`Manual Jog: ${amount > 0 ? 'Maju' : 'Mundur'} ${Math.abs(amount)}% (Pos: ${Math.round(newPos)}%)`);
            return newPos;
        });
    };

    const toggleMode = () => {
        const newMode = mode === 'AUTO' ? 'MANUAL' : 'AUTO';
        
        // Optimistic update: langsung update UI
        setMode(newMode);
        addLog(`Mode: ${newMode}`);
        
        // Set pending flag untuk ignore update dari ESP32 selama 2 detik
        pendingModeChange.current = newMode;
        
        // Clear timeout sebelumnya jika ada
        if (modeChangeTimeout.current) {
            clearTimeout(modeChangeTimeout.current);
        }
        
        // Kirim command ke ESP32
        sendMQTTCommand(newMode);
        
        // Setelah 2 detik, allow ESP32 update mode lagi
        modeChangeTimeout.current = setTimeout(() => {
            pendingModeChange.current = null;
            addLog(`✓ Mode ${newMode} confirmed`);
        }, 2000);
        
        // Stop motor saat ganti mode
        setMotorStatus('IDLE');
    };

    // -- THEME HELPER --
    const theme = {
        bg: isDarkMode ? 'bg-slate-900' : 'bg-[#f0f2f5]',
        text: isDarkMode ? 'text-slate-100' : 'text-slate-800',
        textMuted: isDarkMode ? 'text-slate-400' : 'text-gray-500',
        card: isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200',
        cardHeader: isDarkMode ? 'bg-slate-700/50 border-slate-700' : 'bg-gray-50 border-gray-100',
        nav: isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200',
        buttonSecondary: isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600' : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-600',
        inputBg: isDarkMode ? 'bg-slate-700' : 'bg-gray-200',
        border: isDarkMode ? 'border-slate-700' : 'border-gray-200'
    };

    return (
        <div className={`min-h-screen flex flex-col transition-colors duration-300 ${theme.bg} ${theme.text}`}>
            {/* Header Responsif */}
            <nav className={`${theme.nav} border-b px-4 py-3 sticky top-0 z-50 transition-colors duration-300`}>
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/30">
                            <Icon name="shirt" size={20} />
                        </div>
                        <div>
                            <h1 className={`font-bold text-lg leading-tight ${theme.text}`}>Smart Jemuran IoT</h1>
                            <div className="flex items-center gap-1.5">
                                <span className={`w-2 h-2 rounded-full ${mqttConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                                <span className={`text-xs font-medium ${theme.textMuted}`}>
                                    {mqttConnected ? 'MQTT Online' : 'MQTT Offline'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className={`hidden md:flex items-center gap-4 text-sm ${theme.textMuted}`}>
                            <span className="flex items-center gap-1">
                                <Icon name="wifi" size={16} />
                                <span className={mqttConnected ? 'text-green-500' : 'text-red-500'}>
                                    {mqttConnected ? 'Connected' : 'Disconnected'}
                                </span>
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-mono ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'}`}>v2.1</span>
                        </div>
                        <button
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            className={`p-2 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-slate-700 text-yellow-400 hover:bg-slate-600' : 'bg-gray-100 text-orange-500 hover:bg-gray-200'}`}
                        >
                            {isDarkMode ? <Icon name="moon" size={20} /> : <Icon name="sun" size={20} />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Layout */}
            <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
                    {/* KOLOM KIRI: Visualisasi & Sensor */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* Visualizer Card */}
                        <div className={`rounded-2xl shadow-sm border overflow-hidden relative min-h-[300px] lg:min-h-[400px] transition-colors duration-300 ${theme.card}`}>
                            {/* Weather Background Layer */}
                            <div className={`absolute inset-0 transition-colors duration-500 ${isRaining ? 'bg-slate-800/20' : isSunny ? 'bg-blue-400/10' : 'bg-gray-500/10'}`}>
                                {isRaining && (
                                    <div className="absolute inset-0 overflow-hidden opacity-50 pointer-events-none">
                                        {[...Array(20)].map((_, i) => (
                                            <div key={i} className="absolute bg-blue-400 w-0.5 h-4 rounded-full rain-particle"
                                                style={{
                                                    left: `${Math.random() * 100}%`,
                                                    animationDelay: `${Math.random()}s`,
                                                    animationDuration: `${0.5 + Math.random() * 0.5}s`
                                                }}></div>
                                        ))}
                                    </div>
                                )}
                                {isSunny && !isRaining && (
                                    <div className="absolute right-[-50px] top-[-50px] w-64 h-64 bg-yellow-300 rounded-full blur-3xl opacity-20 animate-pulse"></div>
                                )}
                            </div>

                            {/* House/Garage Structure */}
                            <div className={`absolute left-0 top-0 bottom-0 w-24 border-r z-10 flex flex-col items-center justify-center shadow-lg transition-colors duration-300 ${isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-100 border-slate-200'}`}>
                                <div className={`w-full h-4 absolute top-10 ${isDarkMode ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
                                <div className={`text-xs font-bold -rotate-90 tracking-widest mt-10 ${theme.textMuted}`}>HOME BASE</div>
                            </div>

                            {/* Jemuran Mechanism */}
                            <div className={`absolute top-1/2 left-24 right-8 h-1.5 rounded-full mt-8 ${isDarkMode ? 'bg-slate-600' : 'bg-gray-300'}`}></div>

                            {/* Moving Unit */}
                            <div
                                className="absolute top-1/2 left-24 transition-all duration-100 ease-linear z-20 mt-4"
                                style={{ left: `calc(6rem + ${(position / 100) * 60}%)` }}
                            >
                                <div className="flex flex-col items-center -translate-x-1/2">
                                    <div className="w-1 h-8 bg-gray-400 mb-[-2px]"></div>
                                    <div className="relative group cursor-pointer hover:scale-110 transition-transform">
                                        <Icon name="shirt" size={48} className={isRaining ? "text-blue-500" : isDarkMode ? "text-orange-400" : "text-orange-500"} />
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/70 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                            Posisi: {Math.round(position)}%
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Weather Indicator Top Right */}
                            <div className="absolute top-4 right-4 flex gap-3 z-30">
                                <div className={`px-4 py-2 rounded-full backdrop-blur-md border shadow-sm flex items-center gap-2 ${isRaining ? 'bg-blue-500/20 border-blue-400/30 text-blue-600 dark:text-blue-300' : isSunny ? 'bg-yellow-500/20 border-yellow-400/30 text-yellow-700 dark:text-yellow-300' : 'bg-gray-500/20 border-gray-400/30 text-gray-600 dark:text-gray-300'}`}>
                                    {isRaining ? <Icon name="cloudRain" size={18} /> : isSunny ? <Icon name="sun" size={18} /> : <Icon name="cloud" size={18} />}
                                    <span className="text-sm font-semibold">{isRaining ? "Hujan" : isSunny ? "Cerah" : "Mendung"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Sensor Real-time Data Panel */}
                        <div className={`p-5 rounded-xl border shadow-sm transition-colors duration-300 ${theme.card}`}>
                            <h3 className={`text-xs font-bold uppercase tracking-wider mb-4 ${theme.textMuted}`}>Data Sensor Real-time</h3>
                            <div className="space-y-3">
                                <div className={`p-4 rounded-xl border-2 transition-all flex flex-col gap-2 ${realRainData.isRaining ? 'border-blue-500 bg-blue-500/10' : `${isDarkMode ? 'border-slate-700' : 'border-gray-100'}`}`}>
                                    <div className="flex items-center justify-between">
                                        <span className={`font-semibold text-sm ${realRainData.isRaining ? 'text-blue-600 dark:text-blue-400' : theme.textMuted}`}>
                                            Status Hujan
                                        </span>
                                        <Icon name="cloudRain" size={24} className={realRainData.isRaining ? 'text-blue-600 dark:text-blue-400' : theme.textMuted} />
                                    </div>
                                    <div className={`text-xs ${theme.textMuted}`}>
                                        Main: {realRainData.mainSensor} | Aux1: {realRainData.aux1Sensor} | Aux2: {realRainData.aux2Sensor}
                                    </div>
                                </div>
                                <div className={`p-4 rounded-xl border-2 ${limitOpen ? 'border-green-500 bg-green-500/10' : `${isDarkMode ? 'border-slate-700' : 'border-gray-100'}`}`}>
                                    <div className="flex items-center justify-between">
                                        <span className={`font-semibold text-sm ${limitOpen ? 'text-green-600 dark:text-green-400' : theme.textMuted}`}>
                                            Limit Switch
                                        </span>
                                        <div className={`w-3 h-3 rounded-full ${limitOpen ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* KOLOM KANAN: Kontrol & Config */}
                    <div className="lg:col-span-5 space-y-6">
                        {/* Main Control Panel */}
                        <div className={`rounded-2xl shadow-lg border overflow-hidden transition-colors duration-300 ${theme.card}`}>
                            <div className={`px-6 py-4 border-b flex justify-between items-center ${theme.cardHeader}`}>
                                <h2 className={`font-bold flex items-center gap-2 ${theme.text}`}>
                                    <Icon name="settings" size={18} /> Control Center
                                </h2>
                                <button
                                    onClick={toggleMode}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${mode === 'AUTO' ? 'bg-green-600 text-white' : 'bg-orange-500 text-white'}`}
                                >
                                    {mode} MODE
                                </button>
                            </div>
                            <div className="p-6">
                                {mode === 'AUTO' ? (
                                    <div className="text-center py-8 space-y-3">
                                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 relative ${isDarkMode ? 'bg-green-900/30' : 'bg-green-50'}`}>
                                            <div className={`absolute inset-0 rounded-full border-4 animate-ping opacity-75 ${isDarkMode ? 'border-green-800' : 'border-green-100'}`}></div>
                                            <Icon name="wifi" className="text-green-600" size={32} />
                                        </div>
                                        <h3 className={`font-bold ${theme.text}`}>Otomatisasi Aktif</h3>
                                        <p className={`text-sm px-4 ${theme.textMuted}`}>Sistem memonitor cuaca dan mengatur posisi jemuran tanpa intervensi manual.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={handleManualRetract}
                                                disabled={position <= 0}
                                                className={`col-span-1 p-4 rounded-xl flex flex-col items-center gap-2 transition-colors disabled:opacity-40 shadow-sm border ${isDarkMode ? 'bg-slate-700 border-slate-600 hover:bg-slate-600 text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'}`}
                                            >
                                                <Icon name="arrowLeft" size={28} />
                                                <div className="flex flex-col items-center">
                                                    <span className="font-bold text-sm">TUTUP / MASUK</span>
                                                    <span className={`text-[10px] ${theme.textMuted}`}>Gerak sampai habis</span>
                                                </div>
                                            </button>
                                            <button
                                                onClick={handleManualExtend}
                                                disabled={position >= 100}
                                                className={`col-span-1 p-4 rounded-xl flex flex-col items-center gap-2 transition-colors disabled:opacity-40 shadow-sm border ${isDarkMode ? 'bg-blue-900/30 border-blue-800 hover:bg-blue-900/50 text-blue-300' : 'bg-blue-100 hover:bg-blue-200 text-blue-700 border-blue-200'}`}
                                            >
                                                <Icon name="arrowRight" size={28} />
                                                <div className="flex flex-col items-center">
                                                    <span className="font-bold text-sm">BUKA / KELUAR</span>
                                                    <span className={`text-[10px] ${isDarkMode ? 'text-blue-400' : 'text-blue-600/70'}`}>Gerak sampai habis</span>
                                                </div>
                                            </button>
                                            <button
                                                onClick={handleStop}
                                                className={`col-span-2 p-3 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform border ${isDarkMode ? 'bg-red-900/20 text-red-400 border-red-900/50 hover:bg-red-900/40' : 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200'}`}
                                            >
                                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                                <Icon name="power" size={18} /> STOP MOTOR
                                            </button>
                                        </div>
                                        <div className={`pt-4 border-t ${theme.border}`}>
                                            <p className={`text-xs font-bold mb-2 uppercase flex items-center gap-1 ${theme.textMuted}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${isDarkMode ? 'bg-slate-500' : 'bg-gray-400'}`}></span>
                                                Atur Posisi (Geser Sedikit)
                                            </p>
                                            <div className="grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() => handleJog(-5)}
                                                    disabled={position <= 0}
                                                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 border ${theme.buttonSecondary}`}
                                                >
                                                    <Icon name="arrowLeft" size={14} /> Mundur 5%
                                                </button>
                                                <button
                                                    onClick={() => handleJog(5)}
                                                    disabled={position >= 100}
                                                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 border ${theme.buttonSecondary}`}
                                                >
                                                    Maju 5% <Icon name="arrowRight" size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Motor Config & Visual */}
                        <div className={`rounded-xl shadow-sm border p-6 transition-colors duration-300 ${theme.card}`}>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className={`font-bold text-sm flex items-center gap-2 ${theme.text}`}>
                                    <Icon name="gear" size={16} /> Motor Driver
                                </h3>
                                <div className={`transition-all duration-300 ${motorStatus === 'IDLE' ? (isDarkMode ? 'text-slate-600' : 'text-gray-300') : 'text-blue-600'}`}>
                                    <Icon
                                        name="gear"
                                        className={motorStatus === 'EXTENDING' ? 'spin-cw' : motorStatus === 'RETRACTING' ? 'spin-ccw' : ''}
                                    />
                                </div>
                            </div>
                            <input
                                type="range" min="10" max="100"
                                value={motorSpeed}
                                onChange={(e) => setMotorSpeed(parseInt(e.target.value))}
                                className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-600 mb-2 ${theme.inputBg}`}
                            />
                            <div className={`flex justify-between text-xs mb-4 ${theme.textMuted}`}>
                                <span>PWM: {motorSpeed}%</span>
                                <span className="uppercase">{motorStatus}</span>
                            </div>
                            <div className={`rounded-lg p-3 text-xs border grid grid-cols-2 gap-4 ${theme.cardHeader}`}>
                                <div>
                                    <span className={`block text-[10px] uppercase ${theme.textMuted}`}>Direction</span>
                                    <span className={`font-bold ${motorStatus === 'EXTENDING' ? 'text-green-600 dark:text-green-400' : motorStatus === 'RETRACTING' ? 'text-blue-600 dark:text-blue-400' : theme.textMuted}`}>
                                        {motorStatus === 'IDLE' ? 'STANDBY' : motorStatus === 'EXTENDING' ? 'CW (Maju)' : 'CCW (Mundur)'}
                                    </span>
                                </div>
                                <div>
                                    <span className={`block text-[10px] uppercase ${theme.textMuted}`}>Position</span>
                                    <span className={`font-bold ${theme.text}`}>{Math.round(position)}%</span>
                                </div>
                            </div>
                        </div>

                        {/* Logs */}
                        <div className={`rounded-xl shadow-sm border overflow-hidden flex flex-col h-64 transition-colors duration-300 ${theme.card}`}>
                            <div className={`px-5 py-3 border-b flex justify-between items-center ${theme.cardHeader}`}>
                                <h3 className={`font-bold text-sm flex items-center gap-2 ${theme.text}`}>
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                    Aktivitas Sistem
                                </h3>
                                <button
                                    onClick={() => setLogs([])}
                                    className={`text-[10px] font-bold hover:text-red-500 transition-colors uppercase tracking-wider ${theme.textMuted}`}
                                >
                                    Bersihkan
                                </button>
                            </div>
                            <div className={`overflow-y-auto flex-1 p-0 custom-scrollbar relative ${isDarkMode ? 'bg-slate-900/50' : 'bg-white'}`}>
                                {logs.length === 0 ? (
                                    <div className={`absolute inset-0 flex flex-col items-center justify-center select-none ${isDarkMode ? 'text-slate-700' : 'text-gray-300'}`}>
                                        <Icon name="wifi" size={32} className="mb-2 opacity-20" />
                                        <span className="text-xs font-medium">Sistem siap merekam aktivitas...</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col py-2">
                                        {logs.map((log, i) => {
                                            const timeMatch = log.match(/^\[(.*?)\]/);
                                            const time = timeMatch ? timeMatch[1] : '';
                                            const message = log.replace(/^\[.*?\]\s*/, '');
                                            return (
                                                <div key={i} className={`px-5 py-2 border-b hover:bg-blue-500/10 transition-colors group flex gap-3 items-start last:border-0 ${isDarkMode ? 'border-slate-800' : 'border-gray-50'}`}>
                                                    <div className={`text-[10px] font-mono pt-0.5 min-w-[55px] rounded px-1.5 text-center border ${isDarkMode ? 'text-slate-500 bg-slate-800 border-slate-700' : 'text-gray-400 bg-gray-50 border-gray-100'}`}>
                                                        {time}
                                                    </div>
                                                    <span className={`text-xs font-medium leading-snug group-hover:text-blue-500 transition-colors pt-0.5 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                                                        {message}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
