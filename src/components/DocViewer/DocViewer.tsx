import React, { useEffect, useMemo, useState, useRef } from "react";
import type { CSSProperties } from "react";

export interface DocViewerProps {
  src: string;
  height?: string;
  width?: string;
  containerStyle?: React.CSSProperties;
  useGoogleViewer?: boolean; // Option to force Google Docs viewer for better compatibility
  hidePdfSidebar?: boolean; // New prop to hide PDF sidebar
}

/**
 * DocViewer
 * Supports:
 * - PDF
 * - DOC / DOCX
 * - PPT / PPTX
 * Works with:
 * - S3 presigned URLs
 * - Public URLs
 * 
 * Browser Support:
 * - Chrome: ✅ Full support
 * - Firefox: ✅ Full support
 * - Safari: ✅ Full support (with fallbacks)
 * - Edge: ✅ Full support
 */
export const DocViewer = ({
  src,
  height = "600px",
  width = "100%",
  containerStyle = {},
  useGoogleViewer = false,
  hidePdfSidebar = true, // Default to hiding sidebar
}: DocViewerProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [loadTimeout, setLoadTimeout] = useState<any>();
  const objectRef = useRef<HTMLObjectElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const OFFICE_VIEWER = "https://view.officeapps.live.com/op/embed.aspx?src=";
  const GOOGLE_VIEWER = "https://docs.google.com/viewer?embedded=true&url=";

  /* ---------- Browser Detection ---------- */
  const isSafari = useMemo(() => {
    return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  }, []);

  const isFirefox = useMemo(() => {
    return navigator.userAgent.toLowerCase().indexOf('firefox') > -1;
  }, []);

  /* ---------- Get extension safely (works with S3 URLs) ---------- */
  const getFileExtension = (url: string) => {
    try {
      // Remove query parameters and hash
      const cleanUrl = url?.split('?')[0].split('#')[0];
      const pathname = new URL(cleanUrl).pathname;
      const ext = pathname.split(".").pop()?.toLowerCase();
      return ext || "";
    } catch {
      // If URL parsing fails, try regex
      const match = url?.match(/\.([^./?#]+)(?:[?#]|$)/);
      return match ? match[1].toLowerCase() : "";
    }
  };

  /* ---------- Detect file type ---------- */
  const fileType = useMemo(() => getFileExtension(src), [src]);

  /* ---------- Build PDF URL with parameters to hide sidebar ---------- */
  const buildPdfUrl = (baseUrl: string) => {
    // Remove existing hash if any
    const cleanUrl = baseUrl.split('#')[0];
    
    // PDF.js parameters to hide sidebar and controls
    const params = new URLSearchParams();
    
    if (hidePdfSidebar) {
      // Hide the left sidebar/navigation panel
      params.append('navpanes', '0');      // Hide navigation pane
      params.append('scrollbar', '1');     // Keep scrollbar
      params.append('toolbar', '0');       // Hide toolbar/header
      params.append('statusbar', '0');     // Hide statusbar
      params.append('messages', '0');      // Hide messages
      params.append('view', 'FitH');       // Fit to width
      params.append('pagemode', 'none');   // No sidebar or thumbnails
    } else {
      params.append('navpanes', '1');
      params.append('toolbar', '1');
      params.append('scrollbar', '1');
    }
    
    return `${cleanUrl}#${params.toString()}`;
  };

  /* ---------- Determine viewer URL ---------- */
  const targetURL = useMemo(() => {
    if (!src) return "";

    // Handle Office documents
    if (["doc", "docx", "ppt", "pptx"].includes(fileType || "")) {
      // For Safari, Google Viewer might work better
      if (isSafari && useGoogleViewer) {
        return `${GOOGLE_VIEWER}${encodeURIComponent(src)}`;
      }
      return `${OFFICE_VIEWER}${encodeURIComponent(src)}`;
    }

    // Handle PDFs
    if (fileType === "pdf") {
      return buildPdfUrl(src);
    }

    return "";
  }, [src, fileType, isSafari, useGoogleViewer, hidePdfSidebar]);

  /* ---------- Reset loading state ---------- */
  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    
    // Clear any existing timeout
    if (loadTimeout) {
      clearTimeout(loadTimeout);
    }
    
    // Set a global fallback timeout
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.warn("Document loading timeout - forcing hide loader");
        setIsLoading(false);
      }
    }, 10000); // 10 second timeout
    
    setLoadTimeout(timeout);
    
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [src]);

  /* ---------- Handle PDF loading across browsers ---------- */
  useEffect(() => {
    if (fileType !== "pdf" || !objectRef.current) return;

    let isLoaded = false;
    let loadHandler: () => void;
    let errorHandler: () => void;

    const handleLoadSuccess = () => {
      if (isLoaded) return;
      isLoaded = true;
      
      // Different browsers have different loading behaviors
      if (isSafari) {
        // Safari needs extra time
        setTimeout(() => {
          setIsLoading(false);
        }, 500);
      } else {
        setIsLoading(false);
      }
    };

    const handleLoadError = () => {
      if (isLoaded) return;
      isLoaded = true;
      setIsLoading(false);
      setHasError(true);
    };

    const object = objectRef.current;
    
    // Add event listeners
    object.addEventListener("load", handleLoadSuccess);
    object.addEventListener("error", handleLoadError);
    
    // Firefox specific: check if contentDocument is available
    if (isFirefox) {
      const checkLoaded = setInterval(() => {
        if (object.contentDocument && !isLoaded) {
          clearInterval(checkLoaded);
          handleLoadSuccess();
        }
      }, 100);
      
      setTimeout(() => clearInterval(checkLoaded), 5000);
    }

    return () => {
      object.removeEventListener("load", handleLoadSuccess);
      object.removeEventListener("error", handleLoadError);
    };
  }, [targetURL, fileType, isSafari, isFirefox]);

  /* ---------- Handle iframe loading (Office docs) ---------- */
  useEffect(() => {
    if (fileType === "pdf" || !iframeRef.current) return;

    let isLoaded = false;
    let loadTimeoutId: any;

    const handleLoad = () => {
      if (isLoaded) return;
      isLoaded = true;
      
      // Small delay to ensure content is rendered
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    };

    const handleError = () => {
      if (isLoaded) return;
      isLoaded = true;
      setIsLoading(false);
      setHasError(true);
    };

    const iframe = iframeRef.current;
    iframe.addEventListener("load", handleLoad);
    iframe.addEventListener("error", handleError);

    // Fallback for iframes that don't fire events
    loadTimeoutId = setTimeout(() => {
      if (!isLoaded) {
        console.warn("Iframe load event not fired - forcing hide loader");
        setIsLoading(false);
      }
    }, 3000);

    return () => {
      iframe.removeEventListener("load", handleLoad);
      iframe.removeEventListener("error", handleError);
      clearTimeout(loadTimeoutId);
    };
  }, [targetURL, fileType]);

  /* ---------- Handle CORS and network errors ---------- */
  useEffect(() => {
    const checkDocumentAccess = async () => {
      if (!src) return;
      
      try {
        // Try to fetch the document to check if it's accessible
        const response = await fetch(src, { method: 'HEAD', mode: 'no-cors' });
        // Note: With no-cors, we can't actually check the response status
        // This is just to catch network errors
      } catch (error) {
        console.error("Document access error:", error);
        setHasError(true);
        setIsLoading(false);
      }
    };

    // Only run if there's an error state
    if (hasError) {
      checkDocumentAccess();
    }
  }, [src, hasError]);

  if (!targetURL) {
    return (
      <div style={unsupportedStyle}>
        <span>📄 Preview not available for .{fileType} files</span>
        <a href={src} target="_blank" rel="noopener noreferrer" style={downloadLinkStyle}>
          Download file
        </a>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        ...containerStyle,
      }}
    >
      {/* Loader */}
      {isLoading && (
        <div style={loaderStyle}>
          <div style={loaderContentStyle}>
            <div style={spinnerStyle} />
            <span>Loading document...</span>
            <span style={loaderHintStyle}>This may take a few moments</span>
          </div>
        </div>
      )}

      {/* Error fallback */}
      {hasError && (
        <div style={errorStyle}>
          <span>⚠️ Unable to preview this document</span>
          <p style={errorMessageStyle}>
            This could be due to:
            <br />
            • Large file size
            <br />
            • Network issues
            <br />
            • Browser compatibility
          </p>
          <a 
            href={src} 
            target="_blank" 
            rel="noopener noreferrer" 
            style={downloadButtonStyle}
          >
            Download file
          </a>
        </div>
      )}

      {/* ---------- PDF Viewer ---------- */}
      {fileType === "pdf" ? (
        <object
          ref={objectRef}
          data={targetURL}
          type="application/pdf"
          style={{
            width: "100%",
            height: "100%",
            border: "none",
          }}
        >
          <div style={fallbackStyle}>
            <p>Your browser cannot display this PDF.</p>
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              style={downloadLinkStyle}
            >
              Click here to download
            </a>
          </div>
        </object>
      ) : (
        /* ---------- Office Viewer ---------- */
        <iframe
          ref={iframeRef}
          src={targetURL}
          title="Document Viewer"
          width="100%"
          height="100%"
          style={viewerStyle}
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        />
      )}
    </div>
  );
};

/* ---------- STYLES ---------- */

const viewerStyle: CSSProperties = {
  border: "1px solid #e4e7ec",
  borderRadius: "12px",
  background: "#ffffff",
};

const loaderStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  background: "rgba(0,0,0,0.75)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 10,
  backdropFilter: "blur(4px)",
};

const loaderContentStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "16px",
  background: "rgba(0,0,0,0.9)",
  padding: "24px 32px",
  borderRadius: "12px",
  color: "#fff",
  fontSize: "16px",
};

const spinnerStyle: CSSProperties = {
  width: "40px",
  height: "40px",
  border: "4px solid rgba(255,255,255,0.3)",
  borderTop: "4px solid #ffffff",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
};

const loaderHintStyle: CSSProperties = {
  fontSize: "12px",
  opacity: 0.7,
};

const errorStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  background: "#fff",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  gap: "16px",
  zIndex: 10,
  padding: "20px",
};

const errorMessageStyle: CSSProperties = {
  fontSize: "14px",
  color: "#666",
  margin: "0",
  lineHeight: "1.5",
};

const unsupportedStyle: CSSProperties = {
  padding: "40px 20px",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  alignItems: "center",
  justifyContent: "center",
  background: "#f5f5f5",
  borderRadius: "8px",
  fontSize: "14px",
};

const fallbackStyle: CSSProperties = {
  padding: "40px",
  textAlign: "center",
  background: "#f5f5f5",
  borderRadius: "8px",
};

const downloadLinkStyle: CSSProperties = {
  color: "#0066cc",
  textDecoration: "underline",
  cursor: "pointer",
};

const downloadButtonStyle: CSSProperties = {
  display: "inline-block",
  padding: "10px 20px",
  background: "#0066cc",
  color: "#fff",
  textDecoration: "none",
  borderRadius: "6px",
  marginTop: "8px",
};

// Add animation to document head
if (typeof document !== "undefined" && !document.querySelector("#doc-viewer-styles")) {
  const style = document.createElement("style");
  style.id = "doc-viewer-styles";
  style.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}
