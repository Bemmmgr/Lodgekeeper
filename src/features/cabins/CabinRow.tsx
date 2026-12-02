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
      {/* Price with its discount underneath, like an amount and its detail */}
      <div className={styles.number}>
        <div className={styles.price}>{regularPrice === null ? "Unavailable" : formatCurrency(regularPrice)}</div>
        {discount === null ? (
          <div className={cx(styles.secondary, styles.muted)}>Discount unknown</div>
        ) : discount > 0 ? (
          <div className={cx(styles.secondary, styles.discount)}>{formatCurrency(discount)} off</div>
        ) : null}
      </div>
      {isAdmin ? <CabinRowActions cabin={cabin} /> : <div />}
    </Table.Row>
  );
}

export default CabinRow;
