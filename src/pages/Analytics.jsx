import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function Analytics() {
  const [notes, setNotes] = useState([]);
  const [filter, setFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");

  const [stats, setStats] = useState({
    total: 0,
    work: 0,
    personal: 0,
  });

  const [dailyData, setDailyData] = useState([]);
  const [typeData, setTypeData] = useState([]);

  // LOAD NOTES FROM BACKEND
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch("http://localhost:8081/notes", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        const safeData = Array.isArray(data) ? data : [];

        const formatted = safeData.map((note) => ({
          ...note,
          category: note.category || "personal",
          type: note.type || "other",
          date:
            note.date ||
            note.updatedAt ||
            note.createdAt ||
            new Date().toISOString(),
        }));

        setNotes(formatted);
      } catch (err) {
        console.error("Analytics fetch error:", err);
        setNotes([]);
      }
    };

    loadNotes();
  }, []);

  useEffect(() => {
    if (!notes.length) {
      setStats({
        total: 0,
        work: 0,
        personal: 0,
      });

      setDailyData([]);
      setTypeData([]);
      return;
    }

    let filtered = [...notes];

    // CATEGORY FILTER
    if (filter !== "all") {
      filtered = filtered.filter(
        (note) => note.category === filter
      );
    }

    // TIME FILTER
    if (timeFilter !== "all") {
      const now = new Date();

      filtered = filtered.filter((note) => {
        const d = new Date(note.date);

        if (isNaN(d)) return false;

        const diff =
          (now - d) / (1000 * 60 * 60 * 24);

        if (timeFilter === "week") {
          return diff <= 7;
        }

        if (timeFilter === "month") {
          return diff <= 30;
        }

        return true;
      });
    }

    // STATS
    const statsData = {
      total: filtered.length,
      work: filtered.filter(
        (n) => n.category === "work"
      ).length,
      personal: filtered.filter(
        (n) => n.category === "personal"
      ).length,
    };

    setStats(statsData);

    // DAILY DATA
    const dailyMap = {};

    filtered.forEach((note) => {
      const d = new Date(note.date);

      const key = isNaN(d)
        ? new Date().toISOString().split("T")[0]
        : d.toISOString().split("T")[0];

      dailyMap[key] =
        (dailyMap[key] || 0) + 1;
    });

    const dailyArray = Object.keys(dailyMap).map(
      (date) => ({
        date,
        count: dailyMap[date],
      })
    );

    setDailyData(dailyArray);

    // TYPE DATA
    const typeMap = {};

    filtered.forEach((note) => {
      const type = note.type || "other";

      typeMap[type] =
        (typeMap[type] || 0) + 1;
    });

    const typeArray = Object.keys(typeMap).map(
      (type) => ({
        name: type,
        value: typeMap[type],
      })
    );

    setTypeData(typeArray);
  }, [notes, filter, timeFilter]);

  const COLORS = [
    "#3b82f6",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#06b6d4",
    "#ec4899",
  ];

  const pieData = [
    {
      name: "Work",
      value: stats.work,
    },
    {
      name: "Personal",
      value: stats.personal,
    },
  ];

  const barData = [
    {
      name: "Total",
      value: stats.total,
    },
    {
      name: "Work",
      value: stats.work,
    },
    {
      name: "Personal",
      value: stats.personal,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-900 text-white p-4 md:p-6">

      <h2 className="text-3xl font-bold mb-6">
        📊 Analytics
      </h2>

      {/* FILTERS */}
      <div className="flex flex-wrap gap-3 mb-6">

        {["all", "work", "personal"].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-3 py-1 rounded ${
              filter === c
                ? "bg-yellow-400 text-black"
                : "bg-slate-700"
            }`}
          >
            {c}
          </button>
        ))}

        {["all", "week", "month"].map((t) => (
          <button
            key={t}
            onClick={() => setTimeFilter(t)}
            className={`px-3 py-1 rounded ${
              timeFilter === t
                ? "bg-green-400 text-black"
                : "bg-slate-700"
            }`}
          >
            {t}
          </button>
        ))}

      </div>

      {/* STATS */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">

        <div className="bg-white/10 p-4 rounded-xl text-center">
          <p>Total</p>
          <h3 className="text-2xl">
            {stats.total}
          </h3>
        </div>

        <div className="bg-blue-500/30 p-4 rounded-xl text-center">
          <p>Work</p>
          <h3 className="text-2xl">
            {stats.work}
          </h3>
        </div>

        <div className="bg-green-500/30 p-4 rounded-xl text-center">
          <p>Personal</p>
          <h3 className="text-2xl">
            {stats.personal}
          </h3>
        </div>

      </div>

      <div className="grid md:grid-cols-2 gap-8">

        {/* PIE CHART */}
        <div className="bg-white/10 p-4 rounded-xl">

          <ResponsiveContainer
            width="100%"
            height={250}
          >
            <PieChart>

              <Pie
                data={pieData}
                dataKey="value"
              >
                {pieData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={COLORS[i]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />

            </PieChart>
          </ResponsiveContainer>

        </div>

        {/* BAR CHART */}
        <div className="bg-white/10 p-4 rounded-xl">

          <ResponsiveContainer
            width="100%"
            height={250}
          >
            <BarChart data={barData}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                stroke="#fff"
              />

              <YAxis stroke="#fff" />

              <Tooltip />

              <Bar
                dataKey="value"
                fill="#6366f1"
              />

            </BarChart>
          </ResponsiveContainer>

        </div>

        {/* LINE CHART */}
        <div className="bg-white/10 p-4 rounded-xl md:col-span-2">

          <ResponsiveContainer
            width="100%"
            height={250}
          >
            <LineChart data={dailyData}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                stroke="#fff"
              />

              <YAxis stroke="#fff" />

              <Tooltip />

              <Line
                dataKey="count"
                stroke="#22c55e"
                strokeWidth={3}
              />

            </LineChart>
          </ResponsiveContainer>

        </div>

        {/* TYPE CHART */}
        <div className="bg-white/10 p-4 rounded-xl md:col-span-2">

          <ResponsiveContainer
            width="100%"
            height={300}
          >
            <PieChart>

              <Pie
                data={typeData}
                dataKey="value"
              >
                {typeData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={
                      COLORS[
                        i % COLORS.length
                      ]
                    }
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />

            </PieChart>
          </ResponsiveContainer>

        </div>

      </div>
    </div>
  );
}