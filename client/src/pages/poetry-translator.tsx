import React, { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { PoemLine } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import { useIsMobile } from "@/hooks/use-mobile";

interface TranslationResult {
  literal: string;
  poetic: string;
  modern: string;
}

interface TranslatedLine {
  id: string;
  originalText: string;
  translations: TranslationResult;
}

export default function PoetryTranslator() {
  const [draggedElement, setDraggedElement] = useState<string | null>(null);
  const [translatedLines, setTranslatedLines] = useState<TranslatedLine[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState<string>("Spanish");
  const [expandedLines, setExpandedLines] = useState<Set<string>>(new Set());
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const isMobile = useIsMobile();

  const { data: poemLines, isLoading } = useQuery<PoemLine[]>({
    queryKey: ["/api/poem-lines"],
  });

  const translateMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/translate", { text, targetLanguage });
      return response.json() as Promise<TranslationResult>;
    },
    onSuccess: (translations, originalText) => {
      const newTranslatedLine: TranslatedLine = {
        id: Date.now().toString(),
        originalText,
        translations,
      };
      setTranslatedLines(prev => {
        // Collapse all existing lines when new translation is added
        setExpandedLines(new Set([newTranslatedLine.id]));
        return [...prev, newTranslatedLine];
      });
    },
  });

  const handleDragStart = (e: React.DragEvent, text: string) => {
    setDraggedElement(text);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", text);
  };

  const handleDragEnd = () => {
    setDraggedElement(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    if (draggedElement) {
      translateMutation.mutate(draggedElement);
    }
  };

  const handleLanguageChange = (newLanguage: string) => {
    setTargetLanguage(newLanguage);
    setTranslatedLines([]); // Clear all translations when language changes
    setExpandedLines(new Set());
  };

  const toggleLineExpansion = (lineId: string) => {
    setExpandedLines(prev => {
      const newSet = new Set(prev);
      if (newSet.has(lineId)) {
        newSet.delete(lineId);
      } else {
        newSet.add(lineId);
      }
      return newSet;
    });
  };

  const handleLineClick = (text: string) => {
    if (isMobile) {
      translateMutation.mutate(text);
    }
  };



  if (isLoading) {
    return (
      <div className="poetry-container">
        <div className="poetry-panel poetry-left-panel">
          <div className="poetry-panel-header">TRANSLATION OUTPUT</div>
          <div className="poetry-loading">Loading...</div>
        </div>
        <div className="poetry-panel poetry-right-panel">
          <div className="poetry-panel-header">POEM LINES</div>
          <div className="poetry-loading">Loading poem lines...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Fixed Header with Controls */}
      <div className="poetry-header">
        <div className="poetry-header-controls">
          <Select value={targetLanguage} onValueChange={handleLanguageChange}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Spanish">Spanish</SelectItem>
              <SelectItem value="French">French</SelectItem>
              <SelectItem value="German">German</SelectItem>
              <SelectItem value="Italian">Italian</SelectItem>
              <SelectItem value="Portuguese">Portuguese</SelectItem>
              <SelectItem value="Japanese">Japanese</SelectItem>
              <SelectItem value="Chinese">Chinese</SelectItem>
            </SelectContent>
          </Select>
          
          <Dialog open={isAboutModalOpen} onOpenChange={setIsAboutModalOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="poetry-about-button">
                About
              </Button>
            </DialogTrigger>
            <DialogContent className="poetry-about-modal">
              <DialogHeader>
                <DialogTitle>About This Piece</DialogTitle>
              </DialogHeader>
              <div className="poetry-about-content">
                <p>
                  Based on <em>طواف في المنفى</em> (Perambulation in Exile) by <em>سركون بولص</em> (Sargon Boulus), this interactive piece explores the instability of meaning in translation.
                </p>
                <p>
                  Each Arabic line appears on the right side of the screen. As you drag it leftward, the line is rendered into three different English translations. With each movement, meaning shifts: some phrases dilute, others fracture, others multiply into strange new configurations.
                </p>
                <p>
                  Translation here becomes visible and unstable. The model, the language, even the motion of dragging each line — all act as lenses that reshape the original. Loss becomes palpable. So does mutation.
                </p>
                <p>
                  This is not an effort to fix meaning but to expose its volatility across tongues, across systems, across time.
                </p>
                <p className="poetry-about-credit">
                  instagram.com/yalla_halim
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="poetry-container">
        {/* Left Panel - Translation Output - Initially Empty */}
        <div 
          className="poetry-panel poetry-left-panel"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {translatedLines.length === 0 && !translateMutation.isPending && !dragOver && (
            <div></div>
          )}
          
          {dragOver && (
            <div className="poetry-drop-zone-text">
              Release to translate
            </div>
          )}
          
          {translateMutation.isPending && (
            <div className="poetry-drop-zone-text poetry-loading">
              Translating... Please wait
            </div>
          )}
          
          <div>
            {translatedLines.map((translatedLine) => (
              <div key={translatedLine.id} className="poetry-translation-container">
                <div 
                  className="poetry-original-line poetry-clickable" 
                  onClick={() => toggleLineExpansion(translatedLine.id)}
                >
                  {translatedLine.originalText}
                </div>
                {expandedLines.has(translatedLine.id) && (
                  <div className="poetry-translation-options">
                    <div className="poetry-translation-option">
                      <div className="poetry-translation-text">{translatedLine.translations.literal}</div>
                      <div className="poetry-model-label">openai</div>
                    </div>
                    <div className="poetry-translation-option">
                      <div className="poetry-translation-text">{translatedLine.translations.poetic}</div>
                      <div className="poetry-model-label">anthropic</div>
                    </div>
                    <div className="poetry-translation-option">
                      <div className="poetry-translation-text">{translatedLine.translations.modern}</div>
                      <div className="poetry-model-label">mistral</div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Poem Lines */}
        <div className="poetry-panel poetry-right-panel">
          <div>
            {poemLines?.map((line) => (
              <div
                key={line.id}
                className={`poetry-poem-line ${draggedElement === line.text ? 'dragging' : ''} ${isMobile ? 'poetry-poem-line-mobile' : ''}`}
                draggable={!isMobile}
                onDragStart={!isMobile ? (e) => handleDragStart(e, line.text) : undefined}
                onDragEnd={!isMobile ? handleDragEnd : undefined}
                onClick={() => handleLineClick(line.text)}
              >
                {line.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
