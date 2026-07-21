import React, { useState, useRef } from 'react';
import { toast } from 'react-toastify';
import { FiUploadCloud, FiAlertCircle, FiCheckCircle, FiFile, FiX } from 'react-icons/fi';

const BulkUpload = ({ onUpload }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const processFile = (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.name.endsWith('.json')) {
      toast.error('Please select a JSON file');
      return;
    }
    setFile(selectedFile);
    setUploadResult(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        const logs = Array.isArray(data) ? data : data.logs;
        if (Array.isArray(logs)) {
          setPreview({ logs: logs.slice(0, 3), total: logs.length });
        } else {
          toast.error('File must contain an array of log records, or { logs: [...] }');
          setFile(null);
        }
      } catch (error) {
        toast.error('Invalid JSON format');
        setFile(null);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleFileChange = (e) => processFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    processFile(droppedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleUpload = async () => {
    if (!file) { toast.error('Please select a file first'); return; }
    setUploading(true);
    setUploadResult(null);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const logs = Array.isArray(data) ? data : data.logs;
      if (!Array.isArray(logs)) throw new Error('Invalid data format');
      const result = await onUpload(logs);
      setUploadResult(result);
      toast.success(`Successfully uploaded ${result.data.insertedCount} log records!`);
      clearFile();
    } catch (error) {
      toast.error(error.message || 'Failed to upload logs');
      setUploadResult({ success: false, message: error.message });
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="upload-section">
      <div className="upload-card">
        <h2 className="upload-card-title">
          <FiUploadCloud /> Bulk Upload Logs
        </h2>

        {/* Drop Zone */}
        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="upload-file-input"
          />
          <FiUploadCloud className="upload-zone-icon" />
          <p className="upload-zone-text">Click to upload or drag and drop</p>
          <p className="upload-zone-hint">JSON files only • Max 10,000 records per upload</p>
        </div>

        {/* Preview */}
        {preview && (
          <div className="upload-preview">
            <div className="upload-preview-header">
              <span className="upload-preview-title">
                <FiFile style={{ marginRight: 6, verticalAlign: 'middle' }} />
                Preview ({Math.min(preview.total, 3)} of {preview.total.toLocaleString()} records)
              </span>
              <span className="upload-preview-filename">{file?.name}</span>
            </div>
            {preview.logs.map((log, index) => (
              <div key={index} className="upload-preview-item">
                {JSON.stringify(log)}
              </div>
            ))}
            {preview.total > 3 && (
              <p className="upload-preview-more">... and {(preview.total - 3).toLocaleString()} more records</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="upload-actions">
          <button
            className="btn btn-primary"
            onClick={handleUpload}
            disabled={!file || uploading}
            style={{ flex: 1 }}
          >
            {uploading ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Uploading...</>
            ) : (
              <><FiUploadCloud /> Upload Logs</>
            )}
          </button>
          {file && (
            <button className="btn btn-secondary" onClick={clearFile}>
              <FiX /> Clear
            </button>
          )}
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="upload-progress">
            <div className="upload-progress-bar">
              <div className="upload-progress-fill" style={{ width: '100%' }}></div>
            </div>
          </div>
        )}

        {/* Upload Result */}
        {uploadResult && (
          <div className={`upload-result ${uploadResult.success ? 'success' : 'error'}`}>
            {uploadResult.success ? (
              <FiCheckCircle className="upload-result-icon" />
            ) : (
              <FiAlertCircle className="upload-result-icon" />
            )}
            <div>
              <div className="upload-result-title">
                {uploadResult.success ? 'Upload Successful' : 'Upload Failed'}
              </div>
              <div className="upload-result-message">{uploadResult.message}</div>
              {uploadResult.data && (
                <div className="upload-result-stats">
                  <div className="upload-result-stat">
                    <div className="upload-result-stat-label">Inserted</div>
                    <div className="upload-result-stat-value">{uploadResult.data.insertedCount?.toLocaleString()}</div>
                  </div>
                  <div className="upload-result-stat">
                    <div className="upload-result-stat-label">Failed</div>
                    <div className="upload-result-stat-value">{uploadResult.data.failedCount?.toLocaleString()}</div>
                  </div>
                  <div className="upload-result-stat">
                    <div className="upload-result-stat-label">Total</div>
                    <div className="upload-result-stat-value">{uploadResult.data.totalReceived?.toLocaleString()}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkUpload;