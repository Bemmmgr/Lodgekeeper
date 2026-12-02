import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import styles from "./Table.module.css";

// Compound table: the column template is set once and shared by every row
const TableContext = createContext<{ columns: string } | null>(null);

function useColumns(): CSSProperties {
  const context = useContext(TableContext);
  if (!context) throw new Error("Table components must be used inside <Table>");
  return { "--table-columns": context.columns } as CSSProperties;
}

function Table({ columns, children }: { columns: string; children: ReactNode }) {
  return (
    <TableContext.Provider value={{ columns }}>
      <div className={styles.scroller}>
        <div className={styles.table} role="table">
          {children}
        </div>
      </div>
    </TableContext.Provider>
  );
}

function Header({ children }: { children: ReactNode }) {
  return (
    <header className={styles.header} role="row" style={useColumns()}>
      {children}
    </header>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <div className={styles.row} role="row" style={useColumns()}>
      {children}
    </div>
  );
}

function Body<T>({ data, render }: { data: T[]; render: (item: T) => ReactNode }) {
  if (!data.length) return <p className={styles.empty}>No data to show at the moment</p>;
  return <section>{data.map(render)}</section>;
}

function Footer({ children }: { children: ReactNode }) {
  return <footer className={styles.footer}>{children}</footer>;
}

Table.Header = Header;
Table.Body = Body;
Table.Row = Row;
Table.Footer = Footer;

export default Table;
