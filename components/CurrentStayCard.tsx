import styles from "./CurrentStayCard.module.css";
import Flag from "./Flag";
import { formatDateRange, getDaysRemaining, formatCheckoutDate } from "@/utils/formatting";

interface StayData {
  city: string;
  country_code: string;
  start_date: string;
  end_date: string;
}

export default function CurrentStayCard({ data }: { data: StayData }) {
  const daysLeft = getDaysRemaining(data.end_date);
  const checkoutDate = formatCheckoutDate(data.end_date);
  
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <div className={styles.badge}>On Trip</div>
        <div className={styles.flag}>
          <Flag countryCode={data.country_code} />
        </div>
      </div>
      
      <div className={styles.main}>
        <h2 className={styles.city}>{data.city}</h2>
        <p className={styles.dates}>{formatDateRange(data.start_date, data.end_date)}</p>
      </div>

      <div className={styles.footer}>
        <div className={styles.stat}>
          <span className={styles.val}>{daysLeft}</span>
          <span className={styles.lbl}>days left</span>
        </div>
        <div className={styles.checkout}>
           Checkout: {checkoutDate}
        </div>
      </div>
    </div>
  );
}