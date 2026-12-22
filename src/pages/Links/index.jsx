import { useEffect, useState } from "react";
import Header from "../../component/header";
import Sidebar from "../../component/sidebar";
import {
  deleteShortLink,
  getUserShortLinks,
  updateShortLink,
} from "../../services/linkService";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";

const styles = {
  container: "min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100",
  contentContainer: "mx-auto flex max-w-screen-2xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8",
  sidebar: "shrink-0",
  mainContent: "min-w-0 flex-1 overflow-hidden",
  table: "min-w-[1100px] w-full border-separate border-spacing-0 text-left text-sm [&_th]:whitespace-nowrap [&_th]:bg-slate-50 [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-slate-500 [&_td]:px-4 [&_td]:py-4 [&_td]:align-middle [&_td]:text-slate-700 dark:[&_th]:bg-slate-800/70 dark:[&_th]:text-slate-300 dark:[&_td]:text-slate-300 [&_tbody_tr:hover]:bg-slate-50/80 dark:[&_tbody_tr:hover]:bg-slate-800/40 [&_tr:not(:last-child)_td]:border-b [&_tr:not(:last-child)_td]:border-slate-100 dark:[&_tr:not(:last-child)_td]:border-slate-800",
  sortIcon: "ml-1 inline h-3 w-3 cursor-pointer opacity-50 hover:opacity-100",
  sortIcon1: "ml-1 inline h-3 w-3 cursor-pointer opacity-50 hover:opacity-100",
  shortLinkCell: "min-w-64 whitespace-nowrap",
  statusCell: "whitespace-nowrap text-emerald-700 dark:text-emerald-400",
  inactive: "text-slate-500 dark:text-slate-400",
  actionButton: "inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white",
  deleteButton: "inline-flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 shadow-sm transition hover:bg-red-100 hover:text-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400 dark:hover:bg-red-900/60 dark:hover:text-red-300",
  pagination: "flex flex-wrap items-center justify-center gap-2 border-t border-slate-100 px-4 py-4 dark:border-slate-800 [&_button]:grid [&_button]:h-9 [&_button]:min-w-9 [&_button]:place-items-center [&_button]:rounded-lg [&_button]:px-2 [&_button]:text-sm [&_button]:text-slate-600 [&_button:hover]:bg-slate-100 dark:[&_button]:text-slate-300 dark:[&_button:hover]:bg-slate-800 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40",
  prevButton: "",
  active: "bg-indigo-600 !text-white font-semibold shadow-sm [&:hover]:bg-indigo-600",
  modalOverlay: "fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm",
  modalContent: "max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:p-8",
  modalHeader: "mb-6 flex items-start justify-between text-lg font-semibold",
  urlLabel: "mt-5 block text-sm font-medium text-slate-700 dark:text-slate-300",
  remarksLabel: "mt-5 block text-sm font-medium text-slate-700 dark:text-slate-300",
  inputFieldModal: "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white",
  inputFieldModal1: "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white",
  expirationContainer: "mt-5 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60",
  toggleBtn: "float-right h-4 w-4 accent-indigo-600",
  toggle: "",
  thumb: "hidden",
  thumbActive: "",
  buttonContainer: "mt-7 flex justify-end gap-3",
  clearButton: "cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium dark:border-slate-700",
  createButtonModal: "cursor-pointer rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700",
  headerOverlay: "fixed inset-0 z-50 bg-slate-950/50",
  deleteModal: "fixed inset-0 z-50 grid place-items-center p-4",
  deleteModalContent: "w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900",
  deleteModalButtons: "mt-6 flex justify-end gap-3",
  cancelDeleteButton: "cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700",
  confirmDeleteButton: "cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white",
};

const formatDateTimeLocal = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

function Links() {
  const [shortLinks, setShortLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userId] = useState(localStorage.getItem("userId"));
  const [currentPage, setCurrentPage] = useState(1);
  const [linksPerPage] = useState(5);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLink, setSelectedLink] = useState(null);
  const [destinationUrl, setDestinationUrl] = useState("");
  const [remarks, setRemarks] = useState("");
  const [hasExpiration, setHasExpiration] = useState(false);
  const [expiresAt, setExpiresAt] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [sortOrder, setSortOrder] = useState("desc");
  const [statusSortOrder, setStatusSortOrder] = useState("active");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [linkToDelete, setLinkToDelete] = useState(null);

  const location = useLocation();
  const searchQuery = new URLSearchParams(location.search).get("search") || "";

  // Fetch user's short links
  useEffect(() => {
    if (!userId) {
      console.error("User ID is missing");
      setLoading(false);
      return;
    }

    const fetchShortLinks = async () => {
      try {
        const data = await getUserShortLinks(userId);
        setShortLinks(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchShortLinks();
  }, [userId]); // Fetch links when userId changes

  const fetchShortLinks = async () => {
    try {
      const data = await getUserShortLinks(userId);
      setShortLinks(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditClick = (link) => {
    setSelectedLink(link);
    setDestinationUrl(link.originalUrl);
    setRemarks(link.remarks || "");
    setHasExpiration(!!link.expiresAt);
    setExpiresAt(
      link.expiresAt ? formatDateTimeLocal(link.expiresAt) : ""
    );
    setReminderAt(link.reminderAt ? formatDateTimeLocal(link.reminderAt) : "");
    setIsModalOpen(true);
  };

  // Call this function after successfully updating a link
  const handleLinkUpdate = async () => {
    await fetchShortLinks(); // Refresh short links immediately
    setIsModalOpen(false); // Close modal
  };

  const handleSaveLink = async () => {
    const reminderDate = reminderAt ? new Date(reminderAt) : null;
    if (
      reminderDate &&
      (!Number.isFinite(reminderDate.getTime()) || reminderDate <= new Date())
    ) {
      toast.error("Choose a future date and time for the reminder.");
      return;
    }

    setIsSaving(true);
    try {
      await updateShortLink(selectedLink.shortCode, {
        originalUrl: destinationUrl,
        remarks,
        expiresAt:
          hasExpiration && expiresAt ? new Date(expiresAt).toISOString() : null,
        reminderAt: reminderDate ? reminderDate.toISOString() : null,
      });
      await handleLinkUpdate();
      toast.success("Link updated successfully.");
    } catch (error) {
      toast.error(error.message || "Unable to update link.");
    } finally {
      setIsSaving(false);
    }
  };

  // delete modal

  const handleDeleteClick = (link) => {
    setLinkToDelete(link);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteShortLink(linkToDelete.shortCode);
      setShortLinks((prevLinks) =>
        prevLinks.filter(
          (shortLink) => shortLink.shortCode !== linkToDelete.shortCode
        )
      );
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
  };

  // Filter shortLinks based on searchQuery (remarks)
  const filteredLinks = searchQuery
    ? shortLinks.filter((link) =>
        link.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : shortLinks;

  // Handle pagination
  const indexOfLastLink = currentPage * linksPerPage;
  const indexOfFirstLink = indexOfLastLink - linksPerPage;
  const currentLinks = filteredLinks.slice(indexOfFirstLink, indexOfLastLink);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const totalPages = Math.ceil(filteredLinks.length / linksPerPage);

  // Reset currentPage to 1 when searchQuery changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  const handleSortClick = () => {
    if (sortOrder === "desc") {
      setSortOrder("asc");
      const sortedLinks = [...shortLinks].sort((a, b) => {
        return new Date(a.createdAt) - new Date(b.createdAt);
      });
      setShortLinks(sortedLinks);
    } else {
      setSortOrder("desc");
      const sortedLinks = [...shortLinks].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      setShortLinks(sortedLinks);
    }
  };

  const handleStatusSortClick = () => {
    if (statusSortOrder === "active") {
      setStatusSortOrder("inactive");
      const sortedLinks = [...shortLinks].sort((a, b) => {
        const aStatus =
          !a.expiresAt || new Date(a.expiresAt) > new Date() ? 1 : 0;
        const bStatus =
          !b.expiresAt || new Date(b.expiresAt) > new Date() ? 1 : 0;
        return bStatus - aStatus;
      });
      setShortLinks(sortedLinks);
    } else {
      setStatusSortOrder("active");
      const sortedLinks = [...shortLinks].sort((a, b) => {
        const aStatus =
          !a.expiresAt || new Date(a.expiresAt) > new Date() ? 1 : 0;
        const bStatus =
          !b.expiresAt || new Date(b.expiresAt) > new Date() ? 1 : 0;
        return aStatus - bStatus;
      });
      setShortLinks(sortedLinks);
    }
  };

  // const handleDeleteClick = (link) => {
  //   setLinkToDelete(link);
  //   setIsDeleteModalOpen(true);
  // };

  // const handleConfirmDelete = async () => {
  //   try {
  //     await deleteShortLink(linkToDelete.shortCode);
  //     setShortLinks((prevLinks) =>
  //       prevLinks.filter(
  //         (shortLink) => shortLink.shortCode !== linkToDelete.shortCode
  //       )
  //     );
  //   } catch (error) {
  //     console.error("Delete error:", error);
  //   } finally {
  //     setIsDeleteModalOpen(false);
  //   }
  // };

  // const handleCancelDelete = () => {
  //   setIsDeleteModalOpen(false);
  // };

  return (
    <div className={styles.container}>
      <Header fetchShortLinks={fetchShortLinks} />
      <div className={styles.contentContainer}>
        <div className={styles.sidebar}>
          <Sidebar />
        </div>
        <div className={styles.mainContent}>
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">Manage</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your links</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Keep your saved links tidy and easy to find.</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  Date{" "}
                  <img
                    src="https://res.cloudinary.com/dfrujgo0i/image/upload/v1738668276/Icons_9_s2no4r.png"
                    alt=""
                    className={styles.sortIcon}
                    onClick={() => handleSortClick()}
                  />
                </th>
                <th>Original Link</th>
                <th>Short Link</th>
                <th>Remarks</th>
                <th>Clicks</th>
                <th>Email reminder</th>
                <th>
                  Status{" "}
                  <img
                    src="https://res.cloudinary.com/dfrujgo0i/image/upload/v1738668276/Icons_9_s2no4r.png"
                    alt=""
                    className={styles.sortIcon1}
                    onClick={() => handleStatusSortClick()}
                  />
                </th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentLinks.map((link) => (
                <tr key={link._id}>
                  {/* <td>{new Date(link.createdAt).toLocaleString()}</td> */}
                  <td className="whitespace-nowrap">
                    {new Date(link.createdAt).toLocaleString("en-US", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false, // This ensures 24-hour format
                    })}
                  </td>
                  {/* <td>{link.originalUrl}</td> */}
                  <td className="max-w-56 truncate whitespace-nowrap" title={link.originalUrl}>
                    {link.originalUrl.split("/").slice(0, 3).join("/") + "..."}
                  </td>
                  <td className={styles.shortLinkCell}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 flex-1 truncate" title={link.shortUrl}>
                        {link.shortUrl.length > 25 ? `${link.shortUrl.slice(0, 25)}...` : link.shortUrl}
                      </span>
                      <button
                        type="button"
                        aria-label="Copy short link"
                        title="Copy short link"
                        className={styles.actionButton}
                        onClick={() => {
                          navigator.clipboard
                            .writeText(link.shortUrl)
                            .then(() => toast.success("Short URL copied!"))
                            .catch(() => toast.error("Could not copy short URL."));
                        }}
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                          <rect x="8" y="8" width="12" height="13" rx="2" />
                          <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
                        </svg>
                      </button>
                    </div>
                  </td>

                  <td>{link.remarks}</td>
                  <td>{link.clicks || 0}</td>
                  <td className="whitespace-nowrap">
                    {link.reminderAt ? (
                      <div>
                        <p>{new Date(link.reminderAt).toLocaleString()}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {link.reminderStatus === "sent"
                            ? "Email sent"
                            : link.reminderStatus === "failed"
                              ? "Delivery failed"
                              : link.reminderStatus === "sending"
                                ? "Sending"
                                : "Scheduled"}
                        </p>
                      </div>
                    ) : (
                      "Not set"
                    )}
                  </td>
                  {/* <td className={styles.statusCell}>
                    {!link.expiresAt || new Date(link.expiresAt) > new Date()
                      ? "Active"
                      : "Inactive"}
                  </td> */}
                  <td
                    className={`${styles.statusCell} ${
                      !link.expiresAt || new Date(link.expiresAt) > new Date()
                        ? ""
                        : styles.inactive
                    }`}
                  >
                    {!link.expiresAt || new Date(link.expiresAt) > new Date()
                      ? "Active"
                      : "Inactive"}
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Edit link"
                        title="Edit link"
                        onClick={() => handleEditClick(link)}
                        className={styles.actionButton}
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                          <path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete link"
                        title="Delete link"
                        onClick={() => handleDeleteClick(link)}
                        className={styles.deleteButton}
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                          <path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 14h11l1-14M9 7V4h6v3" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {currentLinks.length === 0 && (
                <tr><td colSpan="8" className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">No links found. Create your first link to get started.</td></tr>
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className={styles.pagination}>
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className={styles.prevButton}
            >
              <img
                src="https://res.cloudinary.com/dfrujgo0i/image/upload/v1738679886/carat_iyudem.png"
                alt=""
              />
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
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <img
                src="https://res.cloudinary.com/dfrujgo0i/image/upload/v1738679885/carat_1_tmijdt.png"
                alt=""
              />
            </button>
          </div>
          </div>

          {/* Edit Modal */}
          {isModalOpen && (
            <div className={styles.modalOverlay}>
              <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                  <p>Edit Link</p>
                  <img
                    onClick={() => setIsModalOpen(false)}
                    src="https://res.cloudinary.com/dfrujgo0i/image/upload/v1738233632/close_FILL0_wght400_GRAD0_opsz24_5_1_nhvtsa.png"
                    alt="Close"
                    style={{ cursor: "pointer" }}
                  />
                </div>
                <p className={styles.urlLabel}>
                  Destination Url <span>*</span>
                </p>
                <input
                  type="text"
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  className={styles.inputFieldModal}
                />
                <p className={styles.remarksLabel}>
                  Remarks <span>*</span>
                </p>
                <textarea
                  // type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className={styles.inputFieldModal1}
                />
                <div className={styles.expirationContainer}>
                  <p>Link Expiration</p>
                  {/* <input
                  type="checkbox"
                  checked={hasExpiration}
                  onChange={() => setHasExpiration(!hasExpiration)}
                /> */}
                  <button
                    className={`${styles.toggleBtn} ${
                      hasExpiration ? styles.toggle : ""
                    }`}
                    onClick={() => setHasExpiration(!hasExpiration)}
                  >
                    <div
                      className={`${styles.thumb} ${
                        hasExpiration ? styles.thumbActive : ""
                      }`}
                    ></div>
                  </button>
                  <input
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className={styles.inputFieldModal}
                    disabled={!hasExpiration}
                  />
                </div>
                <label className="mt-5 block rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                  Email reminder
                  <span className="mt-1 block font-normal text-slate-500 dark:text-slate-400">
                    We’ll send it to your registered email address.
                  </span>
                  <input
                    type="datetime-local"
                    value={reminderAt}
                    min={formatDateTimeLocal(new Date())}
                    onChange={(e) => setReminderAt(e.target.value)}
                    className={styles.inputFieldModal}
                  />
                  {reminderAt && (
                    <button
                      type="button"
                      onClick={() => setReminderAt("")}
                      className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                      Remove reminder
                    </button>
                  )}
                </label>
                <div className={styles.buttonContainer}>
                  <p
                    onClick={() => setIsModalOpen(false)}
                    className={styles.clearButton}
                  >
                    Cancel
                  </p>
                  <button
                    type="button"
                    onClick={handleSaveLink}
                    disabled={isSaving}
                    className={`${styles.createButtonModal} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {isSaving ? "Saving…" : "Save"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Delete modal */}
          {isDeleteModalOpen && (
            <div>
              <div className={styles.headerOverlay}>
                {/* Empty overlay to cover the header */}
              </div>
              <div className={styles.deleteModal}>
                <div className={styles.deleteModalContent}>
                  {/* <img
                    src="https://res.cloudinary.com/dfrujgo0i/image/upload/v1738736299/window-close_noskus.png"
                    alt=""
                    onClick={handleCancelDelete}
                  /> */}
                  <p>Are you sure you want to remove this link?</p>
                  <div className={styles.deleteModalButtons}>
                    <p
                      className={styles.cancelDeleteButton}
                      onClick={handleCancelDelete}
                    >
                      No
                    </p>
                    <p
                      className={styles.confirmDeleteButton}
                      onClick={handleConfirmDelete}
                    >
                      Yes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Links;
