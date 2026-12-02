import CabinRow from "./CabinRow";
import Table from "../../ui/Table";
import Spinner from "../../ui/Spinner";
import { useCabins } from "./useCabins";
import Menus from "../../ui/Menus";
import { useSearchParams } from "react-router-dom";
import Empty from "../../ui/Empty";
import CabinQueryError from "./CabinQueryError";
import { getVisibleCabins } from "./cabinTableModel";
import type { Cabin } from "./cabinTypes";
import styles from "./Cabins.module.css";

// fetching cabins data
function CabinTable() {
  const { isLoading, cabins, isError, isFetching, refetch } = useCabins();
  // 
  const [searchParams] = useSearchParams();

  if (isLoading) return <Spinner role="status" aria-label="Loading cabins" />;

  const queryError = (
    <CabinQueryError
      onRetry={() => void refetch()}
      isRetrying={isFetching}
      hasCachedData={cabins !== undefined}
    />
  );
  if (!cabins) return queryError;

  const sortedCabins = getVisibleCabins(
    cabins,
    searchParams.get("discount"),
    searchParams.get("sortBy"),
  );

  return (
    <>
      {isError && queryError}
      {!cabins.length ? (
        <Empty resourceName="cabins" />
      ) : (
        <Menus>
          <Table columns="72px minmax(0, 1fr) 136px 104px 36px">
            <Table.Header>
              <div role="columnheader">
                <span className="sr-only">Photo</span>
              </div>
              <div role="columnheader">Cabin</div>
              <div role="columnheader" className={styles.number}>Price per night</div>
              <div role="columnheader" className={styles.number}>Discount</div>
              <div role="columnheader">
                <span className="sr-only">Actions</span>
              </div>
            </Table.Header>

            <Table.Body
              data={sortedCabins}
              render={(cabin: Cabin) => <CabinRow key={cabin.id} cabin={cabin} />}
            />
          </Table>
        </Menus>
      )}
    </>
  );
}

export default CabinTable;
