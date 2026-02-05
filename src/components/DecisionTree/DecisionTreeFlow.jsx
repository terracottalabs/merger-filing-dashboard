import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Controls,
  MiniMap,
  Background,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { StartNode, DecisionNode, InfoNode, OutcomeNode } from './index';
import * as hongKongData from '../../data/hongKongDecisionTree';
import * as franceData from '../../data/franceDecisionTree';
import * as euData from '../../data/euDecisionTree';
import * as usData from '../../data/usDecisionTree';
import * as argentinaData from '../../data/argentinaDecisionTree';
import * as australiaData from '../../data/australiaDecisionTree';
import * as chileData from '../../data/chileDecisionTree';
import * as finlandData from '../../data/finlandDecisionTree';
import * as germanyData from '../../data/germanyDecisionTree';
import * as icelandData from '../../data/icelandDecisionTree';
import * as indiaData from '../../data/indiaDecisionTree';
import * as indonesiaData from '../../data/indonesiaDecisionTree';
import * as japanData from '../../data/japanDecisionTree';
import * as belgiumData from '../../data/belgiumDecisionTree';
import * as brazilData from '../../data/brazilDecisionTree';
import * as chinaData from '../../data/chinaDecisionTree';
import * as colombiaData from '../../data/colombiaDecisionTree';
import * as laoPDRData from '../../data/laoPDRDecisionTree';
import * as netherlandsData from '../../data/netherlandsDecisionTree';
import * as newZealandData from '../../data/newZealandDecisionTree';
import * as peruData from '../../data/peruDecisionTree';
import * as serbiaData from '../../data/serbiaDecisionTree';
import * as southAfricaData from '../../data/southAfricaDecisionTree';
import * as ukData from '../../data/ukDecisionTree';
import * as spainData from '../../data/spainDecisionTree';
import * as switzerlandData from '../../data/switzerlandDecisionTree';
import * as guineaData from '../../data/guineaDecisionTree';
import * as kazakhstanData from '../../data/kazakhstanDecisionTree';
import * as madagascarData from '../../data/madagascarDecisionTree';
import * as mongoliaData from '../../data/mongoliaDecisionTree';
import * as philippinesData from '../../data/philippinesDecisionTree';
import * as papuaNewGuineaData from '../../data/papuaNewGuineaDecisionTree';
import * as rwandaData from '../../data/rwandaDecisionTree';
import * as zambiaData from '../../data/zambiaDecisionTree';
import * as ecuadorData from '../../data/ecuadorDecisionTree';
import './DecisionTree.css';
import EUCaseAnalysis from './EUCaseAnalysis';

const nodeTypes = {
  start: StartNode,
  decision: DecisionNode,
  info: InfoNode,
  outcome: OutcomeNode,
};

const jurisdictionData = {
  hongKong: hongKongData,
  france: franceData,
  eu: euData,
  us: usData,
  argentina: argentinaData,
  australia: australiaData,
  chile: chileData,
  finland: finlandData,
  germany: germanyData,
  iceland: icelandData,
  india: indiaData,
  indonesia: indonesiaData,
  japan: japanData,
  belgium: belgiumData,
  brazil: brazilData,
  china: chinaData,
  colombia: colombiaData,
  laoPDR: laoPDRData,
  netherlands: netherlandsData,
  newZealand: newZealandData,
  peru: peruData,
  serbia: serbiaData,
  southAfrica: southAfricaData,
  uk: ukData,
  spain: spainData,
  switzerland: switzerlandData,
  guinea: guineaData,
  kazakhstan: kazakhstanData,
  madagascar: madagascarData,
  mongolia: mongoliaData,
  philippines: philippinesData,
  papuaNewGuinea: papuaNewGuineaData,
  rwanda: rwandaData,
  zambia: zambiaData,
  ecuador: ecuadorData,
};

const nodeColor = (node) => {
  // Check if node is dimmed (de-emphasized)
  const isDimmed = node.data?.isDimmed;

  switch (node.type) {
    case 'start':
      return isDimmed ? '#c4c4c4' : '#667eea';
    case 'decision':
      return isDimmed ? '#c4c4c4' : '#3b82f6';
    case 'info':
      return isDimmed ? '#c4c4c4' : '#6b7280';
    case 'outcome':
      if (node.data?.status === 'success') return isDimmed ? '#a3d9b1' : '#22c55e';
      if (node.data?.status === 'warning') return isDimmed ? '#f5d491' : '#eab308';
      if (node.data?.status === 'error') return isDimmed ? '#f5a3a3' : '#ef4444';
      return isDimmed ? '#c4c4c4' : '#6b7280';
    default:
      return isDimmed ? '#c4c4c4' : '#6b7280';
  }
};

function DecisionTreeFlowInner({ jurisdiction = 'hongKong', caseAnalysisMode = false, setCaseAnalysisMode }) {
  const data = jurisdictionData[jurisdiction] || jurisdictionData.hongKong;
  const [nodes, setNodes, onNodesChange] = useNodesState(data.initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(data.initialEdges);
  const [activePath, setActivePath] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const interactionTimeoutRef = useRef(null);
  const { setViewport } = useReactFlow();

  // Set initial viewport centered on start node
  useEffect(() => {
    const startNode = data.initialNodes.find(n => n.id === 'start');
    if (startNode) {
      // Center on start node with good zoom
      setTimeout(() => {
        const isMobile = window.innerWidth < 768;
        const zoom = isMobile ? 0.6 : 0.85;
        const nodeWidth = 300; // approximate node width
        setViewport({
          x: (-startNode.position.x * zoom) + (window.innerWidth / 2) - (nodeWidth * zoom / 2),
          y: (-startNode.position.y * zoom) + 100,
          zoom: zoom,
        }, { duration: 0 });
      }, 50);
    }
  }, [jurisdiction, data.initialNodes, setViewport]);

  // Handle interaction state for minimap visibility
  const handleMoveStart = useCallback(() => {
    if (interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
    }
    setIsInteracting(true);
  }, []);

  const handleMoveEnd = useCallback(() => {
    interactionTimeoutRef.current = setTimeout(() => {
      setIsInteracting(false);
    }, 1500);
  }, []);

  // Update nodes/edges when jurisdiction changes
  useEffect(() => {
    const newData = jurisdictionData[jurisdiction] || jurisdictionData.hongKong;
    setNodes(newData.initialNodes);
    setEdges(newData.initialEdges);
    // Reset active path when jurisdiction changes
    setActivePath([]);
  }, [jurisdiction, setNodes, setEdges]);

  // Apply path highlighting when case analysis mode or active path changes
  useEffect(() => {
    if (!caseAnalysisMode || activePath.length === 0) {
      // Reset all nodes and edges to normal state
      setNodes((nds) =>
        nds.map((node) => ({
          ...node,
          data: { ...node.data, isDimmed: false, isHighlighted: false },
        }))
      );
      setEdges((eds) =>
        eds.map((edge) => ({
          ...edge,
          style: { strokeWidth: 2, stroke: '#94a3b8' },
          animated: false,
        }))
      );
      return;
    }

    // Get all node IDs in the active path
    const pathNodeIds = new Set(activePath);

    // Update nodes - highlight path nodes, dim others
    setNodes((nds) =>
      nds.map((node) => {
        const isInPath = pathNodeIds.has(node.id);
        return {
          ...node,
          data: {
            ...node.data,
            isDimmed: !isInPath,
            isHighlighted: isInPath,
          },
        };
      })
    );

    // Update edges - highlight path edges, dim others
    // Use functional update to access current edges without depending on edges state
    setEdges((eds) => {
      // Get all edge IDs in the active path (edges connecting consecutive path nodes)
      const pathEdgeIds = new Set();
      for (let i = 0; i < activePath.length - 1; i++) {
        const sourceId = activePath[i];
        const targetId = activePath[i + 1];
        const edge = eds.find(
          (e) => e.source === sourceId && e.target === targetId
        );
        if (edge) {
          pathEdgeIds.add(edge.id);
        }
      }

      return eds.map((edge) => {
        const isInPath = pathEdgeIds.has(edge.id);
        return {
          ...edge,
          style: isInPath
            ? { strokeWidth: 3, stroke: '#667eea' }
            : { strokeWidth: 1, stroke: '#cbd5e1' },
          animated: isInPath,
        };
      });
    });
  }, [caseAnalysisMode, activePath, setNodes, setEdges]);

  const onNodeClick = useCallback((_event, node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const defaultEdgeOptions = useMemo(() => ({
    style: { strokeWidth: 2, stroke: '#94a3b8' },
    labelStyle: { fill: '#475569', fontWeight: 500, fontSize: 12 },
    labelBgStyle: { fill: '#f1f5f9', fillOpacity: 0.9 },
    labelBgPadding: [4, 4],
    labelBgBorderRadius: 4,
  }), []);

  const isEU = jurisdiction === 'eu';

  // Reset active path when case analysis mode is turned off
  useEffect(() => {
    if (!caseAnalysisMode) {
      setActivePath([]);
    }
  }, [caseAnalysisMode]);

  return (
    <div className="decision-tree-container">
      <div className="decision-tree-flow">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onMoveStart={handleMoveStart}
          onMoveEnd={handleMoveEnd}
          nodeTypes={nodeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          minZoom={0.3}
          maxZoom={1.5}
          nodesDraggable={true}
          nodesConnectable={false}
          elementsSelectable={true}
        >
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={nodeColor}
            nodeStrokeWidth={3}
            zoomable
            pannable
            className={isInteracting ? 'minimap-visible' : 'minimap-hidden'}
          />
          <Background variant="dots" gap={16} size={1} color="#e2e8f0" />
        </ReactFlow>
      </div>

      {caseAnalysisMode && isEU && (
        <EUCaseAnalysis
          activePath={activePath}
          setActivePath={setActivePath}
          nodes={nodes}
        />
      )}

      {selectedNode && !caseAnalysisMode && (
        <div className="decision-tree-detail-panel">
          <div className="detail-panel-header">
            <h3>{selectedNode.data.label}</h3>
            <button
              className="detail-panel-close"
              onClick={() => setSelectedNode(null)}
            >
              &times;
            </button>
          </div>
          <div className="detail-panel-content">
            {selectedNode.data.description && (
              <div className="detail-section">
                <h4>Description</h4>
                <p>{selectedNode.data.description}</p>
              </div>
            )}
            {selectedNode.data.details && (
              <div className="detail-section">
                <h4>Details</h4>
                <pre className="detail-text">{selectedNode.data.details}</pre>
              </div>
            )}
            {selectedNode.data.thresholds && (
              <div className="detail-section">
                <h4>Thresholds</h4>
                <table className="threshold-table">
                  <thead>
                    <tr>
                      <th>Condition</th>
                      <th>Requirement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedNode.data.thresholds.map((t, i) => (
                      <tr key={i}>
                        <td>{t.condition}</td>
                        <td>{t.requirement}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {selectedNode.data.options && (
              <div className="detail-section">
                <h4>Options</h4>
                <ul className="detail-options">
                  {selectedNode.data.options.map((opt, i) => (
                    <li key={i}>{opt}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Wrapper component that provides ReactFlow context
function DecisionTreeFlow({ jurisdiction, caseAnalysisMode, setCaseAnalysisMode }) {
  return (
    <ReactFlowProvider>
      <DecisionTreeFlowInner
        jurisdiction={jurisdiction}
        caseAnalysisMode={caseAnalysisMode}
        setCaseAnalysisMode={setCaseAnalysisMode}
      />
    </ReactFlowProvider>
  );
}

export default DecisionTreeFlow;

