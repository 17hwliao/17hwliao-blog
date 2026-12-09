import { clampVolume } from './focus-state'
export type AmbientChannel = 'rain' | 'ocean' | 'drone'
export class AmbientAudio {
	private context: AudioContext
	private master: GainNode
	private analyser: AnalyserNode
	private channels: Record<AmbientChannel, GainNode>
	private sources: (AudioBufferSourceNode | OscillatorNode)[] = []
	private nodes: AudioNode[] = []
	private disposed = false
	constructor() {
		this.context = new AudioContext()
		const ctx = this.context
		this.master = ctx.createGain()
		this.master.gain.value = 0.45
		this.analyser = ctx.createAnalyser()
		this.analyser.fftSize = 512
		this.master.connect(this.analyser).connect(ctx.destination)
		this.channels = { rain: ctx.createGain(), ocean: ctx.createGain(), drone: ctx.createGain() }
		for (const gain of Object.values(this.channels)) { gain.gain.value = 0; gain.connect(this.master) }
		for (const id of ['rain', 'ocean'] as const) {
			const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
			const data = buffer.getChannelData(0)
			let brown = 0
			for (let i = 0; i < data.length; i++) {
				const white = Math.random() * 2 - 1
				brown = (brown + white * 0.02) / 1.02
				data[i] = id === 'rain' ? white * 0.4 : brown * 3.5
			}
			const source = ctx.createBufferSource()
			source.buffer = buffer
			source.loop = true
			const filter = ctx.createBiquadFilter()
			filter.type = id === 'rain' ? 'highpass' : 'lowpass'
			filter.frequency.value = id === 'rain' ? 850 : 320
			source.connect(filter)
			if (id === 'ocean') {
				const tide = ctx.createGain()
				tide.gain.value = 0.65
				const lfo = ctx.createOscillator()
				lfo.frequency.value = 0.09
				const depth = ctx.createGain()
				depth.gain.value = 0.25
				lfo.connect(depth).connect(tide.gain)
				filter.connect(tide).connect(this.channels.ocean)
				this.nodes.push(tide, depth)
				this.sources.push(lfo)
			} else filter.connect(this.channels.rain)
			this.nodes.push(filter)
			this.sources.push(source)
		}
		for (const frequency of [110, 165]) {
			const oscillator = ctx.createOscillator()
			oscillator.frequency.value = frequency
			oscillator.detune.value = frequency === 110 ? -3 : 3
			const soft = ctx.createGain()
			soft.gain.value = 0.12
			oscillator.connect(soft).connect(this.channels.drone)
			this.nodes.push(soft)
			this.sources.push(oscillator)
		}
		for (const source of this.sources) source.start()
	}
	async resume() { if (!this.disposed && this.context.state !== 'running') await this.context.resume() }
	setChannelVolume(id: AmbientChannel, volume: number) {
		if (!this.disposed) this.channels[id].gain.setTargetAtTime(clampVolume(volume), this.context.currentTime, 0.06)
	}
	setMasterMuted(muted: boolean) { if (!this.disposed) this.master.gain.setTargetAtTime(muted ? 0 : 0.45, this.context.currentTime, 0.04) }
	getWaveform(target: Uint8Array<ArrayBuffer>) { if (!this.disposed) this.analyser.getByteTimeDomainData(target) }
	dispose() {
		if (this.disposed) return
		this.disposed = true
		for (const source of this.sources) { source.stop(); source.disconnect() }
		for (const node of [...this.nodes, ...Object.values(this.channels), this.master, this.analyser]) node.disconnect()
		void this.context.close().catch(() => {})
	}
}
