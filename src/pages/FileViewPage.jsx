import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';

const FileViewPage = () => {
    const { id } = useParams();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get(`/files/${id}`)
            .then((res) => {
                const dataUrl = `data:${res.data.mimeType};base64,${res.data.base64}`;
                return fetch(dataUrl).then((r) => r.blob()).then((blob) => ({
                    url: URL.createObjectURL(blob),
                    type: res.data.mimeType,
                    name: res.data.fileName,
                }));
            })
            .then(setFile)
            .catch(() => setError('Failed to load document'))
            .finally(() => setLoading(false));

        return () => {
            if (file?.url) URL.revokeObjectURL(file.url);
        };
    }, [id]);

    if (loading) {
        return <div className="flex items-center justify-center py-20"><i className="mdi mdi-loading mdi-spin text-3xl text-primary-9" /></div>;
    }

    if (error || !file) {
        return (
            <div className="text-center py-20">
                <p className="text-rose-600 font-bold">{error || 'Document not found'}</p>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-500 h-[calc(100vh-120px)] flex flex-col">
            <PageHeader title={file.name || 'Document'} description="View attachment" backTo={-1} />
            <div className="card flex-1 overflow-hidden flex items-center justify-center p-4">
                {file.type.startsWith('image/') ? (
                    <img src={file.url} alt={file.name} className="max-w-full max-h-full object-contain" />
                ) : (
                    <iframe src={file.url} className="w-full h-full border-0 rounded-lg" title={file.name} />
                )}
            </div>
        </div>
    );
};

export default FileViewPage;
