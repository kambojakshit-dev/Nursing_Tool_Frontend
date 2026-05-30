import { ArrowRight, DeleteIcon, Download, Eye, EyeIcon, Pencil, Trash, Trash2 } from "lucide-react";
import { Badge, Overlay, OverlayTrigger, Popover } from "react-bootstrap";
import StatusToggle from "../components/statustoggle/StatusToggle";
import { EyeOpenIcon } from "../assets/icons/Icons";
import { CircularLoader } from "../components/CircularLoader/CirularLoader";

const PatientCell = ({ row }: any) => {
  const initials =
    row?.patient?.name && row?.name !== "-"
      ? row?.patient?.name
        .split(" ")
        .map((n: any) => n[0])
        .join("")
        .slice(0, 2)
      : "";

  return (
    <div className="patient_user_cell">
      <div className="avatar">{initials}</div>
      <div>
        <h4 className="name">{row?.patient?.name || "-"}</h4>

      </div>
    </div>
  );
};
export const GetCompletedDocumentList = (t: any, viewDocument: any, onDownload: any,showTooltipId: any,
  handleEyeClick: any,
  handleResultEyeClick:any,
  setShowTooltipId: any) => [
  {
    name:'MRN Number',
    selector: (row: any) => {
      if (!row?.mrn) return "";
      return `MRN-${row.mrn}`;
    }
  },
  {
    name: t("table.patientName"),
    cell: (row: any) => (
      <PatientCell row={row} />
    )
  },
  {
    name: t("table.sourceDocument"),
    cell: (row: any,index:number) => {
        const buttonId = `eye-button-${index}`;
         
        return (
          <>
            <div className="position-relative">
              <button
                id={buttonId}
                className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center"
                onClick={(e) => handleEyeClick(e, row,index)}
                style={{ cursor: 'pointer' }}
              >
                <Eye size={22} color="#344054" />
              </button>
              {
                showTooltipId === index && (


                  <Overlay
                    show={true}
                    target={document.getElementById(buttonId)}
                    placement="right"
                    rootClose
                    onHide={() => setShowTooltipId(null)}
                  >
                    <Popover
                      id={`popover-${row.id}`}
                      className="shadow border-0 p-0"
                      style={{
                        minWidth: '400px',
                        borderRadius: '8px',
                        border: '1px solid #e9ecef'
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Popover.Body className="p-0">
                        <div className="p-3">
                          <div className="fw-semibold mb-2" style={{ fontSize: '14px', color: '#212529' }}>
                            Source Document
                          </div>


                          <div style={{ fontSize: '13px', color: '#495057' }}>
                            {
                              row?.sourceDocuments?.map((element: any) => {
                                return (
                                  <>
                                    <div className="d-flex mb-1 justify-content-between">
                                      <span className="fw-medium">{element?.fileName}</span>
                                      <span onClick={()=>{viewDocument(element)}}>View</span>
                                    </div>
                                  </>
                                )
                              })
                            }

                          </div>
                        </div>
                      </Popover.Body>
                    </Popover>
                  </Overlay>
                )
              }
            </div>
          </>
        )
      }
  },
  {
    name: t('table.uploadedAt'),
    cell: (row: any) => (
      <span
        title={row?.createdAt
          ? new Date(row.createdAt).toLocaleString()
          : "-"}
      >
        {
          row?.createdAt
            ? new Date(row.createdAt).toLocaleString()
            : "-"
        }
      </span>
    )

  },
  {
    name: t('table.status'),
    cell: (row: any) => (
      <Badge
        pill
        bg={row.status === "COMPLETE" ? "success" : "secondary"}
      >
        {row.status}
      </Badge>
    )
  },
  {
    name: t('table.action'),
    cell: (row: any) => (
      <button className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center">
        <Download
          size={20}
          color="#344054"
          className=""
          onClick={() => { onDownload(row) }}
        />
      </button>
    )
  }
]
export const AdminLogsColumn = (
  t: any,
  showTooltipId: any,
  handleEyeClick: any,
  handleResultEyeClick:any,
  setShowTooltipId: any
) => [
    {
      name: t('table.patientName'),
      selector: (row: any) => {
        const patientName =
          row?.patientName ||
          row?.sourceDocuments?.find((document: any) => document?.extractedSignals?.patientName)
            ?.extractedSignals?.patientName ||
          "-";
        return (
          <>
            <span>{patientName}</span>
          </>
        )
      }
    },
    {
      name: t('table.performedname'),
      selector: (row: any) => {
        return (
          <>
            <span>{row?.nurseName}</span>
          </>
        )
      }
    },
    {
      name: t("table.sourceDocument"),
      cell: (row: any,index:number) => {
        const buttonId = `eye-button-${index}`;
        const redirect=(url:any)=>{
          window.open(url,'_blank')
        }
        return (
          <>
            <div className="position-relative">
              <button
                id={buttonId}
                className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center"
                onClick={(e) => handleEyeClick(e, row,index)}
                style={{ cursor: 'pointer' }}
              >
                <Eye size={22} color="#344054" />
              </button>
              {
                showTooltipId === index && (


                  <Overlay
                    show={true}
                    target={document.getElementById(buttonId)}
                    placement="right"
                    rootClose
                    onHide={() => setShowTooltipId(null)}
                  >
                    <Popover
                      id={`popover-${row.id}`}
                      className="shadow border-0 p-0"
                      style={{
                        minWidth: '400px',
                        borderRadius: '8px',
                        border: '1px solid #e9ecef'
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Popover.Body className="p-0">
                        <div className="p-3">
                          <div className="fw-semibold mb-2" style={{ fontSize: '14px', color: '#212529' }}>
                            Source Document
                          </div>


                          <div style={{ fontSize: '13px', color: '#495057' }}>
                            {
                              row?.sourceDocuments?.map((element: any) => {
                                return (
                                  <>
                                    <div className="d-flex mb-1 justify-content-between">
                                      <span className="fw-medium">{element?.fileName}</span>
                                      <span onClick={()=>{redirect(element.s3Key)}}>View</span>
                                    </div>
                                  </>
                                )
                              })
                            }

                          </div>
                        </div>
                      </Popover.Body>
                    </Popover>
                  </Overlay>
                )
              }
            </div>
          </>
        )
      }
    },{
      name:t('table.uploadedAt'),
      cell:(row:any)=>(
        <>
          {new Date(row?.sourceDocuments?.[0]?.uploadedAt).toLocaleString()}
        </>
      )
    },
    {
      name: t('table.resultDocument'),
      cell: (row: any) => {
        if (row?.status === "DRAFT" || !row?.resultDocument) {
          return (
            <span title="No result document yet">
              <button
                className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center"
                style={{ cursor: 'pointer', opacity: 0.5 }}
                disabled
              >
                <Eye size={22} color="#344054" />
              </button>
            </span>
          )
        }

        return (
            <>
                     <button
            className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center"
            style={{ cursor: 'pointer' }} onClick={()=>{handleResultEyeClick(row)}}
          >
            <Eye size={22} color="#344054" />
          </button>
            </>
       
        )
      }
    },
    {
      name: t('table.status'),
      selector: (row: any) => {
        return (
          <>
            <Badge
              pill
              bg={row.status === "COMPLETE" ? "success" : "secondary"}
              className="px-3 py-2 fw-normal"
              style={{ fontSize: '0.875rem' }}
            >
              {row.status=='COMPLETE'?"Completed":"Draft"}
            </Badge>
          </>
        )
      }
    }
  ]
export const DocumentListColumns = (t: any, viewDocument: any, deletingId: string, onDelete: any, execute: any, showTooltipId: any,
  handleEyeClick: any,
  handleResultEyeClick:any,
  setShowTooltipId: any) => [
  {
    name: "MRN Number",
    selector: (row: any) => {
      if (!row?.mrn) return "";

      // const id =  ;

      return `MRN-${row.mrn}`;
    }
  },
  {
    name: t("table.sourceDocument"),
     cell: (row: any,index:number) => {
        const buttonId = `eye-button-${index}`;
        
        return (
          <>
            <div className="position-relative">
              <button
                id={buttonId}
                className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center"
                onClick={(e) => handleEyeClick(e, row,index)}
                style={{ cursor: 'pointer' }}
              >
                <Eye size={22} color="#344054" />
              </button>
              {
                showTooltipId === index && (


                  <Overlay
                    show={true}
                    target={document.getElementById(buttonId)}
                    placement="right"
                    rootClose
                    onHide={() => setShowTooltipId(null)}
                  >
                    <Popover
                      id={`popover-${row.id}`}
                      className="shadow border-0 p-0"
                      style={{
                        minWidth: '400px',
                        borderRadius: '8px',
                        border: '1px solid #e9ecef'
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Popover.Body className="p-0">
                        <div className="p-3">
                          <div className="fw-semibold mb-2" style={{ fontSize: '14px', color: '#212529' }}>
                            Source Document
                          </div>


                          <div style={{ fontSize: '13px', color: '#495057' }}>
                            {
                              row?.sourceDocuments?.map((element: any) => {
                                return (
                                  <>
                                    <div className="d-flex mb-1 justify-content-between">
                                      <span className="fw-medium">{element?.fileName}</span>
                                      <span style={{cursor:'pointer'}} onClick={()=>{viewDocument(element)}}>View</span>
                                    </div>
                                  </>
                                )
                              })
                            }

                          </div>
                        </div>
                      </Popover.Body>
                    </Popover>
                  </Overlay>
                )
              }
            </div>
          </>
        )
      }
  },
  {
    name: t('table.uploadedAt'),
    cell: (row: any) => (
      <span
        title={row?.createdAt
          ? new Date(row.createdAt).toLocaleString()
          : "-"}
      >
        {
          row?.createdAt
            ? new Date(row.createdAt).toLocaleString()
            : "-"
        }
      </span>
    )

  },

  {
    name: t('table.status'),
    cell: (row: any) => (
      <Badge
        pill
        bg={row.status === "Completed" ? "success" : "secondary"}
        text="white"
      >
        {row.status}
      </Badge>
    )
  },
  {
    name: t('table.action'),
    cell: (row: any) => (
      <>
        <button className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center" title="Delete Draft">
          {deletingId === row?.documentId ? (
            <CircularLoader color="#0392CE" size={20} />
          ) : (
            <Trash2
              size={20}
              color="#344054"
              onClick={() => onDelete(row)}
            />
          )}

        </button>
        <button className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center ms-2" title="Execute Draft">

          <ArrowRight size={16} onClick={() => execute(row)} />
        </button>
      </>
    )
  }
]
export const ContactRequestTable = (t: any, onView: any) => [
  {
    name: t('table.fullname'),
    selector: (row: any) => row?.nurseName
  },
  {
    name: t('table.email'),
    selector: (row: any) => row?.nurseEmail
  },
  {
    name: t('table.subject'),
    selector: (row: any) => row?.subject
  },
  {
    name: t('table.submittedOn'),
    selector: (row: any) => new Date(row.createdAt).toLocaleString()
  },
  {
    name: t('table.action'),
    cell: (row: any) => (
      <>
        <div className="d-flex gap-2">
          <button className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center">
            <Eye
              size={22}
              color="#344054"
              className=""
              onClick={() => onView(row)}
            />
          </button>
        </div>
      </>
    )
  }
]
export const AdminUserRoleList = (onView: any, onEdit: any, t: any, handleStatusToggle: any, onDelete: any) => [
  {
    name: t("table.name"),
    selector: (row: any) => row?.firstName + " " + row?.lastName,
  },
  {
    name: t("table.email"),
    selector: (row: any) => row?.email
  },
  {
    name: t("table.role"),
    selector: (row: any) => row?.role
  },
  {
    name: t("table.status"),
    cell: (row: any) => (
      <StatusToggle
        checked={row.status === "active"}
        onChange={() => handleStatusToggle(row)}
      />
    )
  },
  {
    name: t("table.action"),
    cell: (row: any) => (
      <>
        <div className="d-flex gap-2">
          <button className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center">
            <Eye
              size={22}
              color="#344054"
              className=""
              onClick={() => onView(row)}
            />
          </button>
          <button className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center">
            <Pencil
              size={20}
              color="#344054"
              className=""
              onClick={() => onEdit(row)}
            />
          </button>
          <button className="bg-transparent border-0 p-0 d-flex align-items-center justify-content-center">
            <Trash2
              size={20}
              color="#344054"
              className=""
              onClick={() => { onDelete(row) }}
            />
          </button>
        </div>
      </>
    ),
  },
]
export const AdminDashboardTable = (onView: any, t: any) => [
  {
    name: t("table.reportId"),
    selector: (row: any) => getReportId(row?.reportId),
  },
  {
    name: t("table.patient"),
    cell: (row: any) => <PatientCell row={row} />,
    grow: 2,
  },
  {
    name: t("table.type"),
    selector: (row: any) => row.testType || "-",
  },
  {
    name: t("table.assignedTo"),
    selector: (row: any) => row?.firstName || "-",
  },
  {
    name: t("table.status"),
    cell: (row: any) => {
      const statusConfig =
        STATUS_BADGE_MAP[row.status as StatusType] ?? {
          bg: "dark",
          text: row.status || "Unknown",
        };

      return (
        <Badge
          pill
          bg={statusConfig.bg}
          text={statusConfig.text}
        >
          {statusConfig.text}
        </Badge>
      );
    },
  },
  {
    name: t("table.action"),
    cell: (row: any) => (
      <span
        className="action-icon"
        onClick={() => onView(row)}
      >
        <EyeIcon />
      </span>
    ),
  },
];
function getReportId(id: any) {
  return `REP-${id.slice(-6).toUpperCase()}`;
}
type StatusType = "Completed" | "Reviewed" | "Pending" | "Rejected";

const STATUS_BADGE_MAP: Record<
  StatusType,
  { bg: string; text: string }
> = {
  Completed: { bg: "success", text: "Completed" },
  Reviewed: { bg: "warning", text: "Reviewed" },
  Pending: { bg: "danger", text: "Pending" },
  Rejected: { bg: "secondary", text: "Rejected" },
};
