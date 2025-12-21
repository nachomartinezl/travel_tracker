import styles from "./TripRow.module.css";
import StatusChip from "./StatusChip";
import Flag from "./Flag";
import { formatDateShort, getNights, formatCheckoutDate } from "@/utils/formatting";

type TripRowProps = {
  data: {
    source: "stay" | "plan";
    source_id: string;
    seq: number;
    city: string;
    country_code: string;
    start_date: string;
    end_date: string;
    status: string;
  };
};

export default function TripRow({ data }: TripRowProps) {
  const nights = getNights(data.start_date, data.end_date);
  const checkoutDate = formatCheckoutDate(data.end_date);

  return (
    <div className={styles.row}>
      <div className={styles.dateCol}>
        <span className={styles.start}>{formatDateShort(data.start_date)}</span>
      </div>
      
      <div className={styles.infoCol}>
        <div className={styles.cityLine}>
          <div className={styles.flag}>
            <Flag countryCode={data.country_code} />
          </div>
          <span className={styles.city}>{data.city}</span>
        </div>
        <div className={styles.subLine}>
           Checkout: {checkoutDate} • <span className={styles.nights}>{nights} nights</span>
        </div>
      </div>

      <div className={styles.statusCol}>
        <StatusChip status={data.status} />
      </div>
    </div>
  );
}
