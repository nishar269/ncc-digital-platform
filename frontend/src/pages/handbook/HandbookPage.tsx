import { useState, useEffect } from 'react';
import { Book, ChevronRight, Search, Star, Award, Users, Target, Shirt, Shield, Calendar, FileText, Crosshair, Loader2 } from 'lucide-react';
import { apiClient } from '../../services/api.service';

interface HandbookSection {
    id: string;
    title: string;
    icon: string | null;
    content: HandbookContent[];
}

interface HandbookContent {
    id: string;
    title: string;
    text: string;
}

const IconMap: Record<string, any> = {
    Shield, Award, Users, Target, Shirt, Calendar, FileText, Crosshair, Star, Book
};

const getIcon = (name: string | null) => {
    const Icon = name ? IconMap[name] : Book;
    return Icon ? <Icon className="w-5 h-5" /> : <Book className="w-5 h-5" />;
};

export function HandbookPage() {
    const [sections, setSections] = useState<HandbookSection[]>([]);
    const [selectedSection, setSelectedSection] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchHandbook = async (query?: string) => {
        setIsLoading(true);
        try {
            const url = query ? `/handbook?search=${encodeURIComponent(query)}` : '/handbook';
            const data = await apiClient.get<HandbookSection[]>(url);
            setSections(data);
            if (data.length > 0 && !selectedSection) {
                setSelectedSection(data[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch handbook:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchHandbook(searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const currentSection = sections.find(s => s.id === selectedSection);

    const parseMarkdown = (text: string) => {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                        <Book className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[hsl(var(--color-foreground))]">
                            NCC Handbook
                        </h1>
                        <p className="text-sm text-[hsl(var(--color-muted-foreground))]">
                            Complete reference guide for NCC cadets
                        </p>
                    </div>
                </div>

                {/* Search */}
                <div className="relative max-w-xs w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--color-muted-foreground))]" />
                    <input
                        type="text"
                        placeholder="Search handbook..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input pl-9 text-sm"
                    />
                </div>
            </div>

            {isLoading && sections.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24">
                    <Loader2 className="w-12 h-12 text-[hsl(var(--color-primary))] animate-spin mb-4" />
                    <p className="text-[hsl(var(--color-muted-foreground))]">Loading handbook contents...</p>
                </div>
            ) : (
                <div className="grid lg:grid-cols-4 gap-6">
                    {/* Sidebar Navigation */}
                    <div className="lg:col-span-1">
                        <div className="card-ncc sticky top-4">
                            <h3 className="text-sm font-semibold text-[hsl(var(--color-foreground))] mb-3 flex items-center gap-2">
                                <Star className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                Topics
                            </h3>
                            <nav className="space-y-1">
                                {sections.map((section) => (
                                    <button
                                        key={section.id}
                                        onClick={() => setSelectedSection(section.id)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${selectedSection === section.id
                                            ? 'bg-[hsl(var(--color-primary))] text-white shadow-md'
                                            : 'text-[hsl(var(--color-muted-foreground))] hover:bg-[hsl(var(--color-muted))] hover:text-[hsl(var(--color-foreground))]'
                                            }`}
                                    >
                                        <span className={selectedSection === section.id ? 'text-white' : 'text-[hsl(var(--color-primary))]'}>
                                            {getIcon(section.icon)}
                                        </span>
                                        <span className="font-medium text-sm">{section.title}</span>
                                        {selectedSection === section.id && (
                                            <ChevronRight className="w-4 h-4 ml-auto" />
                                        )}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="lg:col-span-3 space-y-4">
                        {currentSection ? (
                            <>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-lg bg-[hsl(var(--color-primary)/0.1)] flex items-center justify-center">
                                        <span className="text-[hsl(var(--color-primary))]">
                                            {getIcon(currentSection.icon)}
                                        </span>
                                    </div>
                                    <h2 className="text-xl font-bold text-[hsl(var(--color-foreground))]">
                                        {currentSection.title}
                                    </h2>
                                </div>

                                {currentSection.content.map((item) => (
                                    <div key={item.id} className="card-ncc">
                                        <h3 className="text-lg font-semibold text-[hsl(var(--color-foreground))] mb-3 pb-2 border-b border-[hsl(var(--color-border))]">
                                            {item.title}
                                        </h3>
                                        <div
                                            className="text-[hsl(var(--color-muted-foreground))] leading-relaxed prose-sm"
                                            dangerouslySetInnerHTML={{ __html: parseMarkdown(item.text) }}
                                        />
                                    </div>
                                ))}
                            </>
                        ) : sections.length > 0 ? (
                            <div className="card-ncc text-center py-12">
                                <p className="text-[hsl(var(--color-muted-foreground))]">Select a topic from the sidebar to view details.</p>
                            </div>
                        ) : null}

                        {sections.length === 0 && !isLoading && (
                            <div className="card-ncc text-center py-12">
                                <Book className="w-12 h-12 mx-auto text-[hsl(var(--color-muted-foreground))] mb-4" />
                                <p className="text-[hsl(var(--color-muted-foreground))]">
                                    No results found for "{searchQuery}"
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default HandbookPage;
