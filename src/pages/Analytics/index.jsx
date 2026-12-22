import { useEffect, useState } from "react";
import {
  getUserShortLinks,
  getShortLinkResponses,
} from "../../services/linkService";
import Header from "../../component/header";
import Sidebar from "../../component/sidebar";

const styles = {
  container: "min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100",
  contentContainer: "mx-auto flex max-w-screen-2xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8",
  sidebar: "shrink-0",
  mainContent: "min-w-0 flex-1 overflow-hidden",
  table: "min-w-[800px] w-full border-separate border-spacing-0 text-left text-sm [&_th]:whitespace-nowrap [&_th]:bg-slate-50 [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-slate-500 [&_td]:px-4 [&_td]:py-4 [&_td]:align-middle [&_td]:text-slate-700 dark:[&_th]:bg-slate-800/70 dark:[&_th]:text-slate-300 dark:[&_td]:text-slate-300 [&_tbody_tr:hover]:bg-slate-50/80 dark:[&_tbody_tr:hover]:bg-slate-800/40 [&_tr:not(:last-child)_td]:border-b [&_tr:not(:last-child)_td]:border-slate-100 dark:[&_tr:not(:last-child)_td]:border-slate-800",
  sortIcon: "ml-1 inline h-3 w-3 cursor-pointer opacity-50 hover:opacity-100",
  pagination: "flex flex-wrap items-center justify-center gap-2 border-t border-slate-100 px-4 py-4 dark:border-slate-800 [&_button]:min-w-9 [&_button]:rounded-lg [&_button]:px-3 [&_button]:py-2 [&_button]:text-sm [&_button]:text-slate-600 [&_button:hover]:bg-slate-100 dark:[&_button]:text-slate-300 dark:[&_button:hover]:bg-slate-800 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40",
  active: "bg-indigo-600 !text-white font-semibold shadow-sm [&:hover]:bg-indigo-600",
};

function Analytics() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userId = localStorage.getItem("userId");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("asc");
  const rowsPerPage = 8;

  useEffect(() => {
    if (!userId) {
      console.error("User ID is missing");
      setLoading(false);
      return;
    }

    const fetchShortLinks = async () => {
      try {
        const data = await getUserShortLinks(userId);
        // Fetch responses for each short link
        let allResponses = [];
        for (const link of data) {
          const response = await getShortLinkResponses(link.shortCode);
          if (response.responses) {
            allResponses = [
              ...allResponses,
              ...response.responses.map((res) => ({
                ...res,
                originalUrl: link.originalUrl,
                shortUrl: link.shortUrl,
              })),
            ];
          }
        }
        setResponses(allResponses);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchShortLinks();
  }, [userId]);

  // // Calculate total pages based on responses count
  const totalPages = Math.ceil(responses.length / rowsPerPage);

  // Ensure the current page is within bounds
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages > 0 ? totalPages : 1);
    }
  }, [responses, totalPages, currentPage]);

  // Handle page change
  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // Handle sorting by timestamp
  const handleSort = () => {
    const sortedResponses = [...responses].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
    setResponses(sortedResponses);
    setSortOrder(sortOrder === "asc" ? "desc" : "asc"); // Toggle sorting order
  };

  // Get responses for the current page
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentResponses = responses.slice(indexOfFirstRow, indexOfLastRow);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className={styles.container}>
      <Header />
      <div className={styles.contentContainer}>
        <div className={styles.sidebar}>
          <Sidebar />
        </div>
        <div className={styles.mainContent}>
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">Insights</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Click activity</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">See when and where people open your links.</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  Timestamp{" "}
                  <img
                    src="https://res.cloudinary.com/dfrujgo0i/image/upload/v1738668276/Icons_9_s2no4r.png"
                    alt=""
                    className={styles.sortIcon}
                    onClick={handleSort} // Add onClick handler for sorting
                  />
                </th>
                <th>Original Link</th>
                <th>Short Link</th>
                <th>ip address</th>
                <th>User Device</th>
              </tr>
            </thead>
            <tbody>
              {currentResponses.map((response, index) => (
                <tr key={index}>
                  {/* <td>{new Date(response.createdAt).toLocaleString()}</td> */}
                  <td className="whitespace-nowrap">
                    {new Date(response.createdAt).toLocaleString("en-US", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false, // This ensures 24-hour format
                    })}
                  </td>
                  {/* <td>{response.originalUrl}</td> */}
                  <td className="max-w-56 truncate whitespace-nowrap" title={response.originalUrl}>
                    {response.originalUrl.split("/").slice(0, 3).join("/") +
                      "..."}
                  </td>
                  {/* <td>{response.shortUrl}</td> */}
                  <td className="max-w-56 truncate whitespace-nowrap" title={response.shortUrl}>
                    {response.shortUrl.split("/").slice(0, 3).join("/") + "..."}
                  </td>
                  {/* <td>{response.ipAddress}</td> */}
                  <td>{response.ipAddress.split(",")[0]}</td>
                  {/* <td>
                    {response.userDevice.match(/[a-zA-Z]+(?=[^a-zA-Z]*$)/)[0]}
                  </td> */}
                  <td>
                    {response.userDevice.toLowerCase().includes("android")
                      ? "Android"
                      : response.userDevice.match(
                          /[a-zA-Z]+(?=[^a-zA-Z]*$)/
                        )[0]}
                  </td>
                </tr>
              ))}
              {currentResponses.length === 0 && (
                <tr><td colSpan="5" className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">No click activity to show yet.</td></tr>
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className={styles.pagination}>
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => paginate(index + 1)}
                className={currentPage === index + 1 ? styles.active : ""}
                aria-current={currentPage === index + 1 ? "page" : undefined}
                aria-label={`Page ${index + 1}`}
              >
                {index + 1}
              </button>
            ))}

            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
            >
              Next
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
