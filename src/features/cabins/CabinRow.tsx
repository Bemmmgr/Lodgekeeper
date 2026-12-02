import Table from "../../ui/Table";
import { formatCurrency } from "../../utils/helpers";
import { cx } from "../../utils/cx";
import CabinRowActions from "./CabinRowActions";
import { useIsAdmin } from "../staff/staffContext";
import type { Cabin as CabinData } from "./cabinTypes";
import styles from "./Cabins.module.css";

type Props = { cabin: CabinData };

function CabinRow({ cabin }: Props) {
  const isAdmin = useIsAdmin();
  const { name, maxCapacity, regularPrice, discount, image } = cabin;

  return (
    <Table.Row>
      {image ? <img className={styles.image} src={image} alt={name ?? "Cabin"} /> : <span className={styles.noImage}>
          <span className="sr-only">No image</span>
        </span>}
      <div>
        <div className={styles.name}>{name ?? "Unnamed cabin"}</div>
        <div className={styles.secondary}>{maxCapacity === null ? "Capacity unavailable" : `Fits up to ${maxCapacity} guests`}</div>
      </div>
      <div className={cx(styles.number, styles.price)}>{regularPrice === null ? "Unavailable" : formatCurrency(regularPrice)}</div>
      <div className={styles.number}>
        {discount === null ? (
          <span className={styles.muted}>Unknown</span>
        ) : discount === 0 ? (
          <span className={styles.muted}>&mdash;</span>
        ) : (
          <span className={styles.discount}>{formatCurrency(discount)}</span>
        )}
      </div>
      {isAdmin ? <CabinRowActions cabin={cabin} /> : <div />}
    </Table.Row>
  );
}

export default CabinRow;
