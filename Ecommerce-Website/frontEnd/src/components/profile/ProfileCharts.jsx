import { Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";
import {
  averageOf,
  formatMoney,
  monthlyTotals,
  totalOf,
} from "../../utils/profile";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement
);

const COLORS = [
  "#081c15",
  "#1b4332",
  "#2d6a4f",
  "#40916c",
  "#52b788",
  "#95d5b2",
];

const lineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: { beginAtZero: true, grid: { color: "#eee" } },
    x: { grid: { display: false } },
  },
};

function ProfileCharts({
  orders,
  breakdown,
  breakdownTitle,
  moneyTitle,
  averageLabel,
}) {
  const months = monthlyTotals(orders);

  return (
    <section className="stats">
      <div className="stat-box">
        {breakdown.length > 0 ? (
          <Doughnut
            data={{
              labels: breakdown.map(([label]) => label),
              datasets: [
                {
                  data: breakdown.map(([, quantity]) => quantity),
                  backgroundColor: COLORS,
                  borderWidth: 1,
                },
              ],
            }}
            options={{ cutout: "65%" }}
          />
        ) : (
          <p className="no-data">No orders yet</p>
        )}
        <h3>{breakdownTitle}</h3>
        <p>
          <strong>Total Orders:</strong> {orders.length}
        </p>
      </div>
      <div className="stat-box">
        <Line
          data={{
            labels: months.map(([label]) => label),
            datasets: [
              {
                label: moneyTitle,
                data: months.map(([, amount]) => amount),
                borderColor: "#40916c",
                backgroundColor: "#1b4332",
                tension: 0.3,
                pointBackgroundColor: "#081c15",
              },
            ],
          }}
          options={lineOptions}
        />
        <h3>{moneyTitle}</h3>
        <p>
          <strong>Total:</strong> {formatMoney(totalOf(orders))}
        </p>
        <p>
          <strong>{averageLabel}:</strong> {formatMoney(averageOf(orders))}
        </p>
      </div>
    </section>
  );
}

export default ProfileCharts;
