import { useEffect, useState } from "react";
import {
  Cloud,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  MapPin,
  Search,
  Sun,
  Wind,
  Volume2,
} from "lucide-react";
import { SupportedLanguage, WeatherResponse } from "../../types/jarvis";

interface WeatherModuleProps {
  initialCity?: string;
  language: SupportedLanguage;
  onSpeakText: (text: string, lang?: SupportedLanguage) => void;
}

function describeWmoCode(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy / Mist";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain Showers";
  if (code <= 99) return "Thunderstorm";
  return "Atmospheric";
}

function WeatherGlyph({ code }: { code: number }) {
  if (code === 0) return <Sun className="w-7 h-7 text-amber-300" />;
  if (code <= 3) return <CloudSun className="w-7 h-7 text-cyan-300" />;
  if (code <= 48) return <Cloud className="w-7 h-7 text-slate-300" />;
  return <CloudRain className="w-7 h-7 text-sky-300" />;
}

export function WeatherModule({
  initialCity,
  language,
  onSpeakText,
}: WeatherModuleProps) {
  const [cityInput, setCityInput] = useState(initialCity || "Kolkata");
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchByCity = async (city: string) => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`/api/weather?city=${encodeURIComponent(trimmed)}`);
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || "Unable to fetch weather telemetry.");
      }
      setData(json as WeatherResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Weather request failed.");
    } finally {
      setLoading(false);
    }
  };

  const fetchByGeolocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const resp = await fetch(
            `/api/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
          );
          const json = await resp.json();
          if (!resp.ok) {
            throw new Error(json.error || "Unable to fetch local weather.");
          }
          setData(json as WeatherResponse);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Local weather failed.");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        setError("Location permission denied. Enter a city name manually, Sir.");
      }
    );
  };

  useEffect(() => {
    fetchByCity(initialCity || "Kolkata");
  }, [initialCity]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchByCity(cityInput);
  };

  const speakReport = () => {
    if (!data) return;
    const c = data.weather.current;
    const summary = `Current weather in ${data.location.name}, Sir: ${Math.round(
      c.temperature_2m
    )} degrees Celsius, ${describeWmoCode(
      c.weather_code
    )}, with ${c.relative_humidity_2m} percent humidity and wind speed at ${c.wind_speed_10m} kilometers per hour.`;
    onSpeakText(summary, language);
  };

  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/15 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400" />
            <span>Atmospheric Telemetry</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time meteorological feed via Open-Meteo
          </p>
        </div>
        <div className="flex items-center gap-2">
          {data && (
            <button
              type="button"
              onClick={speakReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-xs text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Voice Briefing</span>
            </button>
          )}
          <button
            type="button"
            onClick={fetchByGeolocation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-[#0B1528] text-xs text-slate-200 hover:border-cyan-400/50 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span>Use My Location</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Enter city name (e.g., New Delhi, Kolkata, London, Malibu)..."
            className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !cityInput.trim()}
          className="px-5 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? "Syncing..." : "Fetch Weather"}
        </button>
      </form>

      {error && (
        <div className="p-3.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-[#0B1528] border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && data && (
        <div className="space-y-5">
          {/* Primary Telemetry Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl border border-cyan-500/25 bg-[#0B1528]/90 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">
                  {data.location.name}
                  {data.location.admin1 ? ` · ${data.location.admin1}` : ""}
                  {data.location.country ? ` · ${data.location.country}` : ""}
                </p>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="font-mono-tabular text-4xl font-bold text-cyan-100">
                    {Math.round(data.weather.current.temperature_2m)}°C
                  </span>
                  <span className="text-xs text-slate-400 font-mono-tabular">
                    Feels {Math.round(data.weather.current.apparent_temperature)}°C
                  </span>
                </div>
                <p className="text-sm text-cyan-300 mt-1">
                  {describeWmoCode(data.weather.current.weather_code)}
                </p>
              </div>
              <WeatherGlyph code={data.weather.current.weather_code} />
            </div>

            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl border border-slate-700/70 bg-[#0B1528]/80">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Humidity</span>
                </p>
                <p className="font-mono-tabular text-2xl font-semibold text-slate-100 mt-2">
                  {data.weather.current.relative_humidity_2m}
                  <span className="text-xs text-slate-400 ml-1">%</span>
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-700/70 bg-[#0B1528]/80">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Wind Speed</span>
                </p>
                <p className="font-mono-tabular text-2xl font-semibold text-slate-100 mt-2">
                  {data.weather.current.wind_speed_10m}
                  <span className="text-xs text-slate-400 ml-1">km/h</span>
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-700/70 bg-[#0B1528]/80">
                <p className="text-xs text-slate-400">Surface Pressure</p>
                <p className="font-mono-tabular text-2xl font-semibold text-slate-100 mt-2">
                  {Math.round(data.weather.current.surface_pressure)}
                  <span className="text-xs text-slate-400 ml-1">hPa</span>
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-700/70 bg-[#0B1528]/80">
                <p className="text-xs text-slate-400">Coordinates</p>
                <p className="font-mono-tabular text-sm font-medium text-cyan-200 mt-2.5">
                  {data.location.latitude.toFixed(2)}°, {data.location.longitude.toFixed(2)}°
                </p>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast */}
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
              7-Day Forecast
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {data.weather.daily.time.map((day, idx) => (
                <div
                  key={day}
                  className="p-3 rounded-xl border border-slate-700/70 bg-[#0B1528]/75 flex flex-col justify-between gap-2"
                >
                  <span className="text-xs font-mono-tabular text-slate-400">
                    {new Date(day + "T00:00:00").toLocaleDateString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <div className="flex items-center justify-between">
                    <WeatherGlyph code={data.weather.daily.weather_code[idx]} />
                    <div className="text-right font-mono-tabular">
                      <p className="text-sm font-semibold text-slate-100">
                        {Math.round(data.weather.daily.temperature_2m_max[idx])}°
                      </p>
                      <p className="text-xs text-slate-400">
                        {Math.round(data.weather.daily.temperature_2m_min[idx])}°
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-cyan-300/80 font-mono-tabular">
                    Rain {data.weather.daily.precipitation_probability_max[idx]}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
