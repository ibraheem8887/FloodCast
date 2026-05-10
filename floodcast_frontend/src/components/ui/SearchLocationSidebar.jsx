import React from "react";
import { Search, MapPin, X, Loader2, Check } from "lucide-react";

/**
 * Sidebar component for SearchLocation, containing Search and Results.
 */
export default function SearchLocationSidebar({
  onClose,
  query,
  setQuery,
  status,
  inputRef,
  pinMsg,
  suggestions,
  pick,
  busy,
  selected,
  confirmed,
  confirm
}) {
  return (
    <div className="sl-left">
      <div style={{ padding: "20px 18px 12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <div style={{
              fontSize: 10,
              fontWeight: 700,
              color: "#94a3b8",
              letterSpacing: ".08em",
              textTransform: "uppercase"
            }}>FloodCast Pro</div>
            <h2 style={{
              fontSize: 19,
              fontWeight: 700,
              color: "#0f172a",
              margin: "2px 0 0"
            }}>Update location</h2>
          </div>
          <button onClick={onClose} style={{
            border: "none",
            background: "#f1f5f9",
            color: "#64748b",
            padding: 6,
            borderRadius: 8,
            cursor: "pointer"
          }}>
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>

        <div style={{ position: "relative" }}>
          <span style={{
            position: "absolute",
            left: 11,
            top: "50%",
            transform: "translateY(-50%)",
            color: status === "loading" ? "#2563eb" : "#94a3b8"
          }}>
            {status === "loading" ? <Loader2 size={14} className="spin" /> : <Search size={14} />}
          </span>
          <input
            ref={inputRef}
            className="sl-inp"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="University, City, Hospital..."
          />
          {query && (
            <X size={12} onClick={() => setQuery("")} style={{
              position: "absolute",
              right: 11,
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
              color: "#94a3b8"
            }} />
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 10px" }}>
        {pinMsg && (
          <div style={{
            background: "#fef2f2",
            color: "#ef4444",
            padding: "8px 10px",
            borderRadius: 8,
            fontSize: 11,
            marginBottom: 8
          }}>{pinMsg}</div>
        )}
        {suggestions.map((s, i) => (
          <button key={`${s.id}-${i}`} className="sl-row" onClick={() => pick(s)}>
            <div style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "#f1f5f9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#64748b"
            }}>
              <MapPin size={13} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#0f172a",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              }}>{s.name}</div>
              <div style={{
                fontSize: 11,
                color: "#94a3b8",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              }}>{s.crumb}</div>
            </div>
          </button>
        ))}
      </div>

      <div style={{ padding: 14, borderTop: "1px solid #f1f5f9" }}>
        <div style={{
          background: "#f8fafc",
          padding: "10px 12px",
          borderRadius: 10,
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 12
        }}>
          {busy ? (
            <Loader2 size={14} className="spin" style={{ color: "#2563eb" }} />
          ) : (
            <Check size={14} style={{ color: "#16a34a" }} strokeWidth={3} />
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 9,
              fontWeight: 800,
              color: "#94a3b8",
              textTransform: "uppercase"
            }}>{busy ? "Resolving..." : "Pinned Selection"}</div>
            <div style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#0f172a",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>{selected?.name || "Pakistan"}</div>
          </div>
        </div>
        <button
          className="sl-btn"
          onClick={confirm}
          style={{ background: confirmed ? "#059669" : "#2563eb" }}
        >
          {confirmed ? "Location Confirmed" : "Set Location"}
        </button>
      </div>
    </div>
  );
}
