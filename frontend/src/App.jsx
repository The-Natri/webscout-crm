import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const STATUS_COLORS = { new: "#3388ff", contacted: "#ffa500", converted: "#28a745", rejected: "#dc3545" };

function App() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [sortByQuality, setSortByQuality] = useState(false);

  // 1. Fetch Data
  useEffect(() => {
    const sortParam = sortByQuality ? "?sort_by=quality" : "";
    axios.get(`http://127.0.0.1:8000/leads${sortParam}`)
      .then((res) => setLeads(res.data))
      .catch((err) => console.error(err));
  }, [sortByQuality]);

  // 2. Status Updater
  const updateStatus = (id, newStatus) => {
    axios.put(`http://127.0.0.1:8000/leads/${id}`, { status: newStatus })
      .then(() => {
        setLeads((prev) => prev.map((l) => l._id === id ? { ...l, status: newStatus } : l));
      });
  };

  const toggleCallStatus = (lead) => {
    const nextStatus = lead.status === "contacted" ? "new" : "contacted";
    updateStatus(lead._id, nextStatus);
  };

  // 3. ANALYTICS LOGIC
  const stats = useMemo(() => {
    const total = leads.length;
    const contacted = leads.filter(l => l.status === "contacted").length;
    const converted = leads.filter(l => l.status === "converted").length;
    const rejected = leads.filter(l => l.status === "rejected").length;
    const touched = contacted + converted + rejected; 
    const progress = total === 0 ? 0 : Math.round((touched / total) * 100);
    return { total, contacted, converted, rejected, touched, progress };
  }, [leads]);

// 4. EXPORT TO CSV (Fixed & Bulletproof) 🛡️
  const downloadCSV = () => {
    // Helper: Wraps text in quotes and handles existing quotes (e.g. "Joe's Cafe")
    const escapeCsv = (text) => {
      if (!text) return '""'; // Handle empty/null values
      const stringValue = String(text); // Ensure it's a string
      // Replace any " with "" (CSV standard for escaping quotes)
      const escaped = stringValue.replace(/"/g, '""'); 
      return `"${escaped}"`; // Wrap in quotes
    };

    // A. Define Headers
    const headers = ["Name,Phone,Address,Status,Score,Rating,Reviews"];
    
    // B. Format Rows (Sanitize ALL fields)
    const rows = leads.map(lead => {
      return [
        escapeCsv(lead.name),        // Name might have commas
        escapeCsv(lead.phone),       // Phone definitely has commas sometimes
        escapeCsv(lead.address),     // Address has commas
        escapeCsv(lead.status),
        lead.score,
        lead.rating,
        lead.review_count
      ].join(",");
    });

    // C. Combine and Download
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "webscout_leads_v2.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // 5. Filter Logic
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => lead.name.toLowerCase().includes(search.toLowerCase()));
  }, [leads, search]);

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", fontFamily: "Arial, sans-serif" }}>
      
      {/* SIDEBAR */}
      <div style={{ width: "350px", display: "flex", flexDirection: "column", borderRight: "2px solid #ddd" }}>
        
        {/* Header Section */}
        <div style={{ padding: "20px", background: "#f8f9fa", borderBottom: "1px solid #ddd" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
             <h2 style={{ margin: 0 }}>WebScout 🚀</h2>
             {/* DOWNLOAD BUTTON */}
             <button onClick={downloadCSV} style={{ background: "#28a745", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", fontSize: "0.8rem" }}>
               📥 Export
             </button>
          </div>

          {/* STATS BOARD */}
          <div style={{ marginBottom: "15px", padding: "10px", background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px", fontSize: "0.9rem", fontWeight: "bold" }}>
              <span>Progress: {stats.progress}%</span>
              <span>{stats.touched} / {stats.total}</span>
            </div>
            <div style={{ width: "100%", height: "8px", background: "#e9ecef", borderRadius: "4px", overflow: "hidden" }}>
              <div style={{ width: `${stats.progress}%`, height: "100%", background: "#3388ff", transition: "width 0.3s ease" }}></div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px", fontSize: "0.8rem", textAlign: "center" }}>
              <div style={{ color: "#ffa500", fontWeight: "bold" }}>📞 Called: {stats.contacted}</div>
              <div style={{ color: "#28a745", fontWeight: "bold" }}>✅ Won: {stats.converted}</div>
              <div style={{ color: "#dc3545", fontWeight: "bold" }}>❌ Lost: {stats.rejected}</div>
            </div>
          </div>

          <input 
            type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: "93%", padding: "10px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          />
          <button 
            onClick={() => setSortByQuality(!sortByQuality)}
            style={{ 
              width: "100%", padding: "8px", cursor: "pointer", 
              background: sortByQuality ? "#6f42c1" : "#e9ecef", 
              color: sortByQuality ? "white" : "black", border: "none", borderRadius: "5px"
            }}
          >
            {sortByQuality ? "🌟 Sorting by: Highest Rated" : "📄 Sorting by: Default"}
          </button>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto", padding: "10px" }}>
          <p style={{ color: "#888", fontSize: "0.8rem" }}>Showing {filteredLeads.length} results</p>
          {filteredLeads.map((lead) => (
            <div key={lead._id} style={{ borderBottom: "1px solid #eee", padding: "15px 10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ margin: 0, fontSize: "1rem" }}>{lead.name}</h3>
                <span style={{ 
                  fontSize: "0.7rem", fontWeight: "bold", padding: "2px 6px", borderRadius: "10px", color: "white",
                  backgroundColor: lead.score > 70 ? "#28a745" : (lead.score > 40 ? "#fd7e14" : "#6c757d")
                }}>
                  {lead.score || 0}%
                </span>
              </div>
              <p style={{ margin: "5px 0", fontSize: "0.9em", color: lead.has_phone ? "#2e7d32" : "#d32f2f" }}>
                {lead.has_phone ? `📞 ${lead.phone}` : "❌ No Phone"}
              </p>
              <p style={{ margin: 0, fontSize: "0.8em", color: "#666" }}>📍 {lead.address}</p>
            </div>
          ))}
        </div>
      </div>

      {/* MAP */}
      <div style={{ flex: 1 }}>
        <MapContainer center={[12.9716, 77.5946]} zoom={13} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OSM' />
          {filteredLeads.map((lead) => (
             lead.location && (
              <CircleMarker 
                key={lead._id} center={[lead.location.coordinates[1], lead.location.coordinates[0]]} radius={8} 
                pathOptions={{ color: "white", fillColor: STATUS_COLORS[lead.status] || STATUS_COLORS.new, fillOpacity: 0.8, weight: 1 }}
              >
                <Popup>
                  <div style={{ minWidth: "200px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <h3 style={{ margin: 0 }}>{lead.name}</h3>
                      <span style={{ 
                        fontSize: "0.8rem", fontWeight: "bold", padding: "3px 8px", borderRadius: "10px", color: "white",
                        backgroundColor: lead.score > 70 ? "#28a745" : (lead.score > 40 ? "#fd7e14" : "#6c757d")
                      }}>
                        {lead.score || 0}%
                      </span>
                    </div>
                    <p style={{ margin: "5px 0" }}>⭐ {lead.rating || "N/A"} | 📝 {lead.review_count || 0} reviews</p>
                    <div style={{ display: "flex", gap: "5px", marginTop: "10px" }}>
                      <button onClick={() => toggleCallStatus(lead)} style={{ background: lead.status === "contacted" ? "#6c757d" : "#ffa500", border: "none", padding: "5px 10px", cursor: "pointer", borderRadius: "3px", color: "white" }}>{lead.status === "contacted" ? "↩ Undo" : "📞 Call"}</button>
                      <button onClick={() => updateStatus(lead._id, "converted")} style={{ background: "#28a745", border: "none", padding: "5px 10px", cursor: "pointer", borderRadius: "3px", color: "white" }}>✅ Won</button>
                      <button onClick={() => updateStatus(lead._id, "rejected")} style={{ background: "#dc3545", border: "none", padding: "5px 10px", cursor: "pointer", borderRadius: "3px", color: "white" }}>❌ Lost</button>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            )
          ))}
        </MapContainer>
      </div>
    </div>
  );
}

export default App;