import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

// Two separate scales keep receipts and people from being mistaken for one total.
export default function ParticipationTrend({ series }) {
  return <div className="pa-trends">
    {[
      ["operations", "Recebimentos identificados", "#087b55"],
      ["participants", "Participantes identificados", "#258ca1"],
    ].map(([key, title, color]) => <section key={key} aria-label={title}>
      <h3>{title}</h3>
      <div className="pa-trend-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series} margin={{ top: 12, right: 18, bottom: 12, left: 0 }} accessibilityLayer>
            <CartesianGrid stroke="#d8e6e0" strokeDasharray="3 4" vertical={false}/>
            <XAxis dataKey="date" tickFormatter={value => value.split("-").reverse().slice(0,2).join("/")} minTickGap={30}/>
            <YAxis allowDecimals={false} width={45} domain={[0, "auto"]}/>
            <Tooltip labelFormatter={value => String(value).split("-").reverse().join("/")} formatter={value => [Number(value).toLocaleString("pt-BR"), title]}/>
            <Line dataKey={key} name={title} type="linear" stroke={color} strokeWidth={3} dot={{ r: 4 }} isAnimationActive={false}/>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>)}
  </div>;
}
