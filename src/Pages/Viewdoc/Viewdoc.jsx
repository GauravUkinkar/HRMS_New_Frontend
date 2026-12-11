
import React, { useEffect, useState } from "react";
import "./Viewdoc.scss";

import { GrDocumentPdf } from "react-icons/gr";
import { IoMdDownload } from "react-icons/io";
import { MdOutlinePreview, MdDelete } from "react-icons/md";

import MainPanel from "../../comp/MainPanel/MainPanel";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const BASE_URL = import.meta.env.VITE_USER_BACKEND_URL;

const Viewdoc = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [documents, setDocuments] = useState({});

  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [deletingFile, setDeletingFile] = useState("");

  const [previewFile, setPreviewFile] = useState("");
  const [previewName, setPreviewName] = useState("");

  const navigate = useNavigate();

  // ============================================
  // API URL HELPER
  // ============================================

  const getApiUrl = (path) => {
    const base = String(BASE_URL || "").replace(/\/+$/, "");
    const endpoint = String(path || "").replace(/^\/+/, "");
    return `${base}/${endpoint}`;
  };

  // ============================================
  // GET ALL EMPLOYEES
  // ============================================

  useEffect(() => {
    getAllEmployee();
  }, []);

  const getAllEmployee = async () => {
    try {
      setLoadingEmployees(true);

      const response = await axios.get(
        getApiUrl("Admin/GetAllEmployee"),
        { withCredentials: true }
      );

      const employeeData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      const employeeList = employeeData
        .map((item) => {
          const employee = item?.data || item;

          if (!employee) return null;

          return {
            uid: employee.uid,
            employeeName: employee.employeeName,
            employeeId: employee.employeeId,
            email: employee.email,
          };
        })
        .filter(
          (employee) =>
            employee?.uid !== null &&
            employee?.uid !== undefined &&
            employee?.employeeId
        );

      setEmployees(employeeList);
    } catch (error) {
      console.error("Get Employee Error:", error);
      console.error("Response:", error?.response?.data);

      setEmployees([]);
      toast.error("Unable to load employees.");
    } finally {
      setLoadingEmployees(false);
    }
  };

  // ============================================
  // GET SELECTED EMPLOYEE
  // ============================================

  const getSelectedEmployee = () => {
    return employees.find(
      (employee) =>
        String(employee.uid) === String(selectedEmployee)
    );
  };

  // ============================================
  // GET EMPLOYEE DOCUMENTS
  // ============================================

  const getEmployeeDocuments = async (employeeId) => {
    try {
      setLoadingDocuments(true);

      setDocuments({});
      setPreviewFile("");
      setPreviewName("");

      const response = await axios.get(
        getApiUrl(
          `uploadDoc/getDocumentsByEmployeeId/${encodeURIComponent(
            employeeId
          )}`
        ),
        { withCredentials: true }
      );

      console.log(
        "Employee Documents API Response:",
        response.data
      );

      if (
        response.data?.status === "OK" &&
        response.data?.data
      ) {
        setDocuments(response.data.data);
      } else {
        setDocuments({});
      }
    } catch (error) {
      console.error("Get Documents Error:", error);
      console.error("Response:", error?.response?.data);

      setDocuments({});
      toast.error("Unable to load employee documents.");
    } finally {
      setLoadingDocuments(false);
    }
  };

  // ============================================
  // EMPLOYEE CHANGE
  // ============================================

  const handleEmployeeChange = (event) => {
    const uid = event.target.value;

    setSelectedEmployee(uid);
    setDocuments({});
    setPreviewFile("");
    setPreviewName("");

    if (!uid) return;

    const selectedEmp = employees.find(
      (employee) => String(employee.uid) === String(uid)
    );

    if (selectedEmp?.employeeId) {
      getEmployeeDocuments(selectedEmp.employeeId);
    }
  };

  // ============================================
  // STANDARD DOCUMENT LIST
  // ============================================

  const documentList = [
    { key: "adharCard", name: "Aadhar Card" },
    { key: "aadharCard", name: "Aadhar Card" },
    { key: "panCard", name: "Pan Card" },
    { key: "tenthCertificate", name: "10th Certificate" },
    { key: "twelfthCertificate", name: "12th Certificate" },
    { key: "degreeCertificate", name: "Degree Certificate" },
    { key: "diplomaCertificate", name: "Diploma Certificate" },
    {
      key: "latestEducationCertificateOrDegree",
      name: "Latest Education Certificate",
    },
    { key: "relievingLetter", name: "Relieving Letter" },
    { key: "experianceLetter", name: "Experience Letter" },
    { key: "experienceLetter", name: "Experience Letter" },
    { key: "bankStatement", name: "Bank Statement" },
    { key: "salarySlip1", name: "Salary Slip 1" },
    { key: "salarySlip2", name: "Salary Slip 2" },
    { key: "salarySlip3", name: "Salary Slip 3" },
    { key: "idCard", name: "ID Card" },
  ];

  // ============================================
  // AVAILABLE STANDARD DOCUMENTS
  // ============================================

  const availableDocuments = documentList.filter(
    (document, index, array) => {
      const file = documents?.[document.key];

      const fileExists =
        file !== null &&
        file !== undefined &&
        String(file).trim() !== "";

      if (!fileExists) return false;

      return (
        array.findIndex(
          (item) => item.name === document.name
        ) === index
      );
    }
  );

  // ============================================
  // GET OFFICIAL LETTERS
  // ============================================

  const getOfficialLetters = () => {
    const letters = Array.isArray(documents?.officialLetters)
      ? documents.officialLetters
      : [];

    const officialDocs = [];

    letters.forEach((letter, index) => {
      if (letter?.documentUrl) {
        officialDocs.push({
          id: `official-${index}`,
          name: letter.documentName || "Official Letter",
          deleteDocumentName:
            letter.documentName || "Official Letter",
          url: letter.documentUrl,
          type: "official",
        });
      }

      if (letter?.incrementDocumenturl) {
        officialDocs.push({
          id: `increment-${index}`,
          name: letter.incrementDocumentName || "Increment Letter",
          deleteDocumentName:
            letter.incrementDocumentName || "Increment Letter",
          url: letter.incrementDocumenturl,
          type: "increment",
        });
      }
    });

    // Avoid duplicate URLs
    return officialDocs.filter(
      (item, index, array) =>
        array.findIndex(
          (doc) => doc.url === item.url
        ) === index
    );
  };

  const officialLetters = getOfficialLetters();

  // ============================================
  // GET FILE NAME
  // ============================================

  const getFileName = (filePath, documentName) => {
    if (!filePath) {
      return `${documentName || "document"}.pdf`;
    }

    try {
      const cleanPath = String(filePath)
        .split("?")[0]
        .split("#")[0];

      const fileName = cleanPath.split("/").pop();

      if (fileName && fileName.includes(".")) {
        return decodeURIComponent(fileName);
      }
    } catch (error) {
      console.error("Filename extraction error:", error);
    }

    return `${documentName || "document"}.pdf`;
  };

  const getDeleteFileName = (filePath, documentName) => {
    const fileName = getFileName(filePath, documentName);
    return fileName.replace(/\.[^/.]+$/, "");
  };

  // ============================================
  // GET FILE URL
  // ============================================

  const getFileUrl = (filePath) => {
    if (!filePath) return "";

    const filePathString = String(filePath).trim();

    if (
      filePathString.startsWith("http://") ||
      filePathString.startsWith("https://")
    ) {
      return filePathString;
    }

    return getApiUrl(filePathString);
  };

  // ============================================
  // PREVIEW DOCUMENT
  // ============================================

  const handlePreview = (filePath, documentName) => {
    const fileUrl = getFileUrl(filePath);

    if (!fileUrl) {
      toast.error("Document not available.");
      return;
    }

    setPreviewFile(fileUrl);
    setPreviewName(documentName);
  };

  // ============================================
  // DOWNLOAD STANDARD DOCUMENT
  // ============================================

  const handleDownload = async (filePath, documentName) => {
    try {
      const selectedEmp = getSelectedEmployee();

      if (!selectedEmp?.employeeId) {
        toast.warning("Please select an employee first.");
        return;
      }

      const employeeId = selectedEmp.employeeId;
      const fileName = getFileName(filePath, documentName);

      const downloadUrl = getApiUrl(
        `uploadDoc/download/${encodeURIComponent(
          employeeId
        )}/${encodeURIComponent(fileName)}`
      );

      const response = await axios.get(downloadUrl, {
        responseType: "blob",
        withCredentials: true,
      });

      if (!response.data || response.data.size === 0) {
        throw new Error("Downloaded file is empty.");
      }

      let finalFileName = fileName;

      const contentDisposition =
        response.headers["content-disposition"];

      if (contentDisposition) {
        const match = contentDisposition.match(
          /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i
        );

        if (match) {
          finalFileName = decodeURIComponent(
            match[1] || match[2]
          );
        }
      }

      const blobUrl = window.URL.createObjectURL(
        response.data
      );

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = finalFileName;
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);

      toast.success("Document downloaded successfully.");
    } catch (error) {
      console.error("Standard Document Download Error:", error);
      console.error("Response:", error?.response?.data);

      toast.error(
        "Unable to download document. Please try again."
      );
    }
  };

  // ============================================
  // DOWNLOAD OFFICIAL LETTER
  // ============================================

  const handleOfficialDownload = async (
    fileUrl,
    documentName
  ) => {
    try {
      const response = await axios.get(
        getFileUrl(fileUrl),
        { responseType: "blob" }
      );

      if (!response.data || response.data.size === 0) {
        throw new Error("Downloaded file is empty.");
      }

      const blobUrl = window.URL.createObjectURL(
        response.data
      );

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = getFileName(fileUrl, documentName);
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);

      toast.success(
        `${documentName} downloaded successfully.`
      );
    } catch (error) {
      console.error("Official Letter Download Error:", error);
      console.error("Response:", error?.response?.data);

      toast.error(
        "Unable to download official letter. Check the file server CORS settings."
      );
    }
  };

  // ============================================
  // DELETE STANDARD DOCUMENT
  // API: Admin/deleteFile
  // ============================================

  const handleDelete = async (filePath, documentName) => {
    const fileName = getDeleteFileName(
      filePath,
      documentName
    );

    try {
      const selectedEmp = getSelectedEmployee();

      if (!selectedEmp?.employeeId) {
        toast.warning("Please select an employee first.");
        return;
      }

      if (!fileName) {
        toast.error("Document file name not available.");
        return;
      }

      const response = await axios.delete(
        getApiUrl("Admin/deleteFile"),
        {
          params: {
            employeeId: selectedEmp.employeeId,
            fileName,
          },
          withCredentials: true,
        }
      );

      // Remove the deleted standard document from state
      setDocuments((prev) => {
        const updated = { ...prev };

        Object.keys(updated).forEach((key) => {
          if (
            typeof updated[key] === "string" &&
            updated[key] === filePath
          ) {
            delete updated[key];
          }
        });

        return updated;
      });

      if (previewFile === getFileUrl(filePath)) {
        setPreviewFile("");
        setPreviewName("");
      }

      toast.success(
        response?.data?.message ||
          `${documentName} deleted successfully.`
      );
    } catch (error) {
      console.error("Standard Document Delete Error:", error);
      console.error("Delete Response:", error?.response?.data);

      toast.error(
        error?.response?.data?.message ||
          "Unable to delete document."
      );
    } finally {
      setDeletingFile("");
    }
  };

  // ============================================
  // CONFIRM STANDARD DOCUMENT DELETE
  // ============================================

  const confirmDelete = (filePath, documentName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${documentName}?`
    );

    if (!confirmed) return;

    setDeletingFile(getFileName(filePath, documentName));

    handleDelete(filePath, documentName);
  };

  // ============================================
  // DELETE OFFICIAL DOCUMENT
  // API: Admin/deleteRequiredDoc
  // ============================================

  const handleOfficialDelete = async (letter) => {
    try {
      const selectedEmp = getSelectedEmployee();

      if (!selectedEmp?.email) {
        toast.warning("Employee email not available.");
        return;
      }

      const documentName = letter.deleteDocumentName;

      if (!documentName) {
        toast.error("Document name not available.");
        return;
      }

      console.log("Deleting Official Document:", {
        email: selectedEmp.email,
        documentName,
      });

      const response = await axios.delete(
        getApiUrl("Admin/deleteRequiredDoc"),
        {
          params: {
            email: selectedEmp.email,
            documentName,
          },
          withCredentials: true,
        }
      );

      // Remove only the selected official document
      setDocuments((prev) => {
        const updatedLetters = (
          prev.officialLetters || []
        )
          .map((item) => {
            const updatedItem = { ...item };

            if (item.documentUrl === letter.url) {
              updatedItem.documentUrl = null;
            }

            if (
              item.incrementDocumenturl === letter.url
            ) {
              updatedItem.incrementDocumenturl = null;
            }

            return updatedItem;
          })
          .filter(
            (item) =>
              item.documentUrl ||
              item.incrementDocumenturl
          );

        return {
          ...prev,
          officialLetters: updatedLetters,
        };
      });

      if (previewFile === getFileUrl(letter.url)) {
        setPreviewFile("");
        setPreviewName("");
      }

      toast.success(
        response?.data?.message ||
          `${letter.name} deleted successfully.`
      );
    } catch (error) {
      console.error("Official Document Delete Error:", error);
      console.error("Delete Response:", error?.response?.data);

      toast.error(
        error?.response?.data?.message ||
          "Unable to delete official document."
      );
    } finally {
      setDeletingFile("");
    }
  };

  // ============================================
  // CONFIRM OFFICIAL DOCUMENT DELETE
  // ============================================

  const confirmOfficialDelete = (letter) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${letter.name}?`
    );

    if (!confirmed) return;

    const fileName = getFileName(
      letter.url,
      letter.name
    );

    setDeletingFile(fileName);
    handleOfficialDelete(letter);
  };

  // ============================================
  // FILE TYPE CHECKS
  // ============================================

  const isImageFile = (fileUrl) => {
    return /\.(jpg|jpeg|png|webp|gif|bmp|svg)(\?.*)?$/i.test(
      fileUrl
    );
  };

  const isPdfFile = (fileUrl) => {
    return /\.pdf(\?.*)?$/i.test(fileUrl);
  };

  // ============================================
  // JSX
  // ============================================

  return (
    <MainPanel
      title="Admin Dashboard"
      breadcrumbs={[
        {
          label: "Dashboard",
          link: "/dashboard",
        },
        {
          label: "View Documents",
        },
      ]}
    >
      <button
        type="button"
        className="back-btn"
        onClick={() => navigate("/")}
      >
        ← Back
      </button>

      <div className="view-doc">
        <h1>View Documents</h1>

        <div className="view-doc-bottom">

          {/* EMPLOYEE DROPDOWN */}

          <div className="emp-list">
            <select
              name="employeeName"
              value={selectedEmployee}
              onChange={handleEmployeeChange}
              disabled={loadingEmployees}
            >
              <option value="">
                {loadingEmployees
                  ? "Loading Employees..."
                  : "Select Employee"}
              </option>

              {employees.map((employee) => (
                <option
                  key={employee.uid}
                  value={employee.uid}
                >
                  {employee.employeeName} - {employee.employeeId}
                </option>
              ))}
            </select>
          </div>

          {/* LOADING */}

          {loadingDocuments && (
            <div className="document-loading">
              Loading Documents...
            </div>
          )}

          {/* NO DOCUMENTS */}

          {!loadingDocuments &&
            selectedEmployee &&
            availableDocuments.length === 0 &&
            officialLetters.length === 0 && (
              <div className="no-documents">
                No documents uploaded for this employee.
              </div>
            )}

          {/* DOCUMENTS */}

          {!loadingDocuments &&
            (
              availableDocuments.length > 0 ||
              officialLetters.length > 0
            ) && (
              <div className="document-preview-wrapper">

                {/* DOCUMENT LIST */}

                <div className="document-list">

                  {/* STANDARD DOCUMENTS */}

                  {availableDocuments.map((document) => {
                    const filePath = documents[document.key];

                    const fileName = getFileName(
                      filePath,
                      document.name
                    );

                    return (
                      <div
                        className="document-card"
                        key={document.key}
                      >
                        <GrDocumentPdf className="pdf-icon" />

                        <p>{document.name}</p>

                        <div className="btn-parent">

                          <button
                            type="button"
                            className="pre"
                            onClick={() =>
                              handlePreview(
                                filePath,
                                document.name
                              )
                            }
                          >
                            <MdOutlinePreview />
                            Preview
                          </button>

                          <button
                            type="button"
                            className="down"
                            onClick={() =>
                              handleDownload(
                                filePath,
                                document.name
                              )
                            }
                          >
                            <IoMdDownload />
                            Download
                          </button>

                          {/* STANDARD DELETE BUTTON */}

                          <button
                            type="button"
                            className="delete"
                            onClick={() =>
                              confirmDelete(
                                filePath,
                                document.name
                              )
                            }
                            disabled={
                              deletingFile === fileName
                            }
                          >
                            <MdDelete />

                            {deletingFile === fileName
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </div>
                    );
                  })}

                  {/* OFFICIAL LETTERS */}

                  {officialLetters.map((letter) => {
                    const fileName = getFileName(
                      letter.url,
                      letter.name
                    );

                    return (
                      <div
                        className="document-card"
                        key={letter.id}
                      >
                        <GrDocumentPdf className="pdf-icon" />

                        <p>{letter.name}</p>

                        <div className="btn-parent">

                          <button
                            type="button"
                            className="pre"
                            onClick={() =>
                              handlePreview(
                                letter.url,
                                letter.name
                              )
                            }
                          >
                            <MdOutlinePreview />
                            Preview
                          </button>

                          <button
                            type="button"
                            className="down"
                            onClick={() =>
                              handleOfficialDownload(
                                letter.url,
                                letter.name
                              )
                            }
                          >
                            <IoMdDownload />
                            Download
                          </button>

                          {/* OFFICIAL DOCUMENT DELETE BUTTON */}

                          <button
                            type="button"
                            className="delete"
                            onClick={() =>
                              confirmOfficialDelete(letter)
                            }
                            disabled={
                              deletingFile === fileName
                            }
                          >
                            <MdDelete />

                            {deletingFile === fileName
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </div>
                    );
                  })}

                </div>

                {/* PREVIEW SECTION */}

                <div className="preview-section">
                  {previewFile ? (
                    <>
                      <div className="preview-header">
                        <h2>{previewName}</h2>

                        <button
                          type="button"
                          onClick={() => {
                            setPreviewFile("");
                            setPreviewName("");
                          }}
                        >
                          Close
                        </button>
                      </div>

                      <div className="preview-content">
                        {isImageFile(previewFile) ? (
                          <img
                            src={previewFile}
                            alt={previewName}
                          />
                        ) : isPdfFile(previewFile) ? (
                          <iframe
                            src={previewFile}
                            title={previewName}
                          />
                        ) : (
                          <iframe
                            src={previewFile}
                            title={previewName}
                          />
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="preview-empty">
                      <MdOutlinePreview />
                      <p>
                        Select Preview to view the document
                      </p>
                    </div>
                  )}
                </div>

              </div>
            )}
        </div>
      </div>
    </MainPanel>
  );
};

export default Viewdoc;
