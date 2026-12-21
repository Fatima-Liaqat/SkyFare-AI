"use client";
import { ResponsiveContainer } from "recharts";
import Card from "@/components/Card";

// Card with a fixed-height, responsive area for a Recharts chart
export default function ChartCard({ title, note, children }) {
  return (
    <Card title={title}>
      {note && <p className="muted">{note}</p>}
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
