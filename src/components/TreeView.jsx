import { useMemo, useRef, useState } from 'react'
import Tree from 'react-d3-tree'
import { LocateFixed, Minus, Plus } from 'lucide-react'
import { buildTree, getGenerationCount } from '../lib/family'

function TreeNode({ nodeDatum, toggleNode, onSelect }) {
  const initials = nodeDatum.name.split(' ').map((part) => part[0]).slice(0, 2).join('')
  const width = 164
  return (
    <g onClick={(event) => { event.stopPropagation(); if (nodeDatum.memberId) onSelect(nodeDatum.memberId); else toggleNode() }} className="tree-node" role="button">
      <rect x={-width / 2} y={-38} width={width} height={76} rx={18} />
      <circle cx={-55} cy={0} r={20} />
      <text className="tree-initials" x={-55} y={5} textAnchor="middle">{initials}</text>
      <text className="tree-name" x={-26} y={-4}>{nodeDatum.name.length > 17 ? `${nodeDatum.name.slice(0, 16)}…` : nodeDatum.name}</text>
      {(nodeDatum.alternateName || nodeDatum.spouse) && <text className="tree-spouse" x={-26} y={15}>{nodeDatum.alternateName ? `(${nodeDatum.alternateName})` : `+ ${nodeDatum.spouse}`}</text>}
      {nodeDatum.children?.length > 0 && <g className="branch-toggle" onClick={(event) => { event.stopPropagation(); toggleNode() }}><circle cx={0} cy={43} r={12} /><text x={0} y={47} textAnchor="middle">{nodeDatum.__rd3t?.collapsed ? '+' : '−'}</text></g>}
    </g>
  )
}

export default function TreeView({ members, onSelect }) {
  const containerRef = useRef(null)
  const [zoom, setZoom] = useState(0.72)
  const [translate, setTranslate] = useState({ x: 0, y: 80 })
  const data = useMemo(() => buildTree(members), [members])
  const generations = useMemo(() => getGenerationCount(members), [members])

  function centerTree() {
    const width = containerRef.current?.clientWidth || 360
    setTranslate({ x: width / 2, y: 86 })
    setZoom(width < 600 ? 0.64 : 0.78)
  }

  return (
    <section className="tree-section" aria-label="Family tree">
      <div className="section-heading">
        <div><p className="eyebrow">Bhaggu family</p><h2>{members.length} people, {generations} generations</h2></div>
        <p>Tap + to open a branch · drag to explore</p>
      </div>
      <div className="tree-canvas" ref={(node) => { containerRef.current = node; if (node && translate.x === 0) setTimeout(centerTree, 0) }}>
        <Tree
          data={data}
          initialDepth={1}
          orientation="vertical"
          pathFunc="step"
          zoom={zoom}
          translate={translate}
          onUpdate={({ zoom: nextZoom, translate: nextTranslate }) => { setZoom(nextZoom); setTranslate(nextTranslate) }}
          separation={{ siblings: 1.35, nonSiblings: 1.6 }}
          nodeSize={{ x: 190, y: 132 }}
          renderCustomNodeElement={(props) => <TreeNode {...props} onSelect={onSelect} />}
          enableLegacyTransitions
          transitionDuration={280}
        />
        <div className="map-controls" aria-label="Tree controls">
          <button onClick={() => setZoom((value) => Math.min(value + 0.15, 2))} aria-label="Zoom in"><Plus size={19} /></button>
          <button onClick={() => setZoom((value) => Math.max(value - 0.15, 0.25))} aria-label="Zoom out"><Minus size={19} /></button>
          <button onClick={centerTree} aria-label="Center tree"><LocateFixed size={19} /></button>
        </div>
      </div>
    </section>
  )
}
