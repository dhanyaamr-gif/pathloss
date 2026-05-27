import { Scene } from "@babylonjs/core/scene";
import * as GUI from "@babylonjs/gui";

export type EnvironmentOption = "free" | "urban" | "dense";

export interface SignalState {
	signalDbm: number;
	distanceMeters: number;
	environment: EnvironmentOption;
	pathLossExponent: number;
	shadowingEnabled: boolean;
	sigma: number;
	transmitterPowerDbm: number;
}

const ENV_LABELS: Record<EnvironmentOption, string> = {
	free: "Free Space (n=2)",
	urban: "Urban (n=4)",
	dense: "Dense Urban (n=5)",
};

const ENV_EXPONENTS: Record<EnvironmentOption, number> = {
	free: 2,
	urban: 4,
	dense: 5,
};

function createHeader(text: string): GUI.TextBlock {
	const header = new GUI.TextBlock();
	header.text = text;
	header.color = "white";
	header.fontSize = 18;
	header.height = "26px";
	header.textHorizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
	return header;
}

function createValueText(): GUI.TextBlock {
	const value = new GUI.TextBlock();
	value.color = "#dbeafe";
	value.fontSize = 16;
	value.height = "22px";
	value.textHorizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
	return value;
}

function createRow(): GUI.StackPanel {
	const row = new GUI.StackPanel();
	row.isVertical = false;
	row.height = "30px";
	row.horizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
	row.spacing = 10;
	return row;
}

function createSlider(
	min: number,
	max: number,
	value: number,
	step: number,
	width: string
): GUI.Slider {
	const slider = new GUI.Slider();
	slider.minimum = min;
	slider.maximum = max;
	slider.value = value;
	slider.step = step;
	slider.height = "20px";
	slider.width = width;
	slider.color = "#38bdf8";
	slider.background = "#1f2937";
	return slider;
}

export function createUI(scene: Scene, signalState: SignalState): void {
	const ui = GUI.AdvancedDynamicTexture.CreateFullscreenUI("signal-ui");

	const outageOverlay = new GUI.Rectangle();
	outageOverlay.background = "#ef4444";
	outageOverlay.alpha = 0;
	outageOverlay.thickness = 0;
	outageOverlay.isVisible = false;
	ui.addControl(outageOverlay);

	const panel = new GUI.StackPanel();
	panel.width = "320px";
	panel.paddingTop = "16px";
	panel.paddingLeft = "16px";
	panel.paddingRight = "16px";
	panel.paddingBottom = "12px";
	panel.background = "rgba(15, 23, 42, 0.8)";
	panel.horizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
	panel.verticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
	panel.spacing = 6;
	panel.cornerRadius = 10;
	panel.adaptHeightToChildren = true;
	ui.addControl(panel);

	const title = createHeader("SignalScape3D");
	panel.addControl(title);

	const signalRow = createRow();
	const signalLabel = createValueText();
	signalLabel.text = "Signal: -- dBm";
	signalRow.addControl(signalLabel);
	panel.addControl(signalRow);

	const distanceRow = createRow();
	const distanceLabel = createValueText();
	distanceLabel.text = "Distance: -- m";
	distanceRow.addControl(distanceLabel);
	panel.addControl(distanceRow);

	const outageWarning = new GUI.TextBlock();
	outageWarning.text = "OUTAGE ZONE";
	outageWarning.color = "#f87171";
	outageWarning.fontSize = 16;
	outageWarning.height = "22px";
	outageWarning.isVisible = false;
	outageWarning.textHorizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
	panel.addControl(outageWarning);

	panel.addControl(createHeader("Environment"));
	const environmentGroup = new GUI.StackPanel();
	environmentGroup.isVertical = true;
	environmentGroup.spacing = 2;
	panel.addControl(environmentGroup);

	(Object.keys(ENV_LABELS) as EnvironmentOption[]).forEach((option) => {
		const row = createRow();
		const radio = new GUI.RadioButton();
		radio.group = "environment";
		radio.width = "16px";
		radio.height = "16px";
		radio.color = "#38bdf8";
		radio.isChecked = signalState.environment === option;
		radio.onIsCheckedChangedObservable.add((value) => {
			if (value) {
				signalState.environment = option;
				signalState.pathLossExponent = ENV_EXPONENTS[option];
			}
		});

		const label = new GUI.TextBlock();
		label.text = ENV_LABELS[option];
		label.color = "white";
		label.fontSize = 14;
		label.width = "220px";
		label.textHorizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;

		row.addControl(radio);
		row.addControl(label);
		environmentGroup.addControl(row);
	});

	panel.addControl(createHeader("Shadowing"));
	const shadowRow = createRow();
	const shadowToggle = new GUI.Checkbox();
	shadowToggle.width = "18px";
	shadowToggle.height = "18px";
	shadowToggle.color = "#38bdf8";
	shadowToggle.isChecked = signalState.shadowingEnabled;
	shadowToggle.onIsCheckedChangedObservable.add((value) => {
		signalState.shadowingEnabled = Boolean(value);
	});

	const shadowLabel = new GUI.TextBlock();
	shadowLabel.text = "Shadowing ON";
	shadowLabel.color = "white";
	shadowLabel.fontSize = 14;
	shadowLabel.width = "220px";
	shadowLabel.textHorizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;

	shadowRow.addControl(shadowToggle);
	shadowRow.addControl(shadowLabel);
	panel.addControl(shadowRow);

	const sigmaRow = createRow();
	const sigmaLabel = createValueText();
	sigmaLabel.text = `Sigma: ${signalState.sigma.toFixed(1)}`;
	const sigmaSlider = createSlider(1, 10, signalState.sigma, 0.5, "180px");
	sigmaSlider.onValueChangedObservable.add((value) => {
		signalState.sigma = value;
		sigmaLabel.text = `Sigma: ${value.toFixed(1)}`;
	});
	sigmaRow.addControl(sigmaLabel);
	sigmaRow.addControl(sigmaSlider);
	panel.addControl(sigmaRow);

	const powerRow = createRow();
	const powerLabel = createValueText();
	powerLabel.text = `Tx Power: ${signalState.transmitterPowerDbm.toFixed(0)} dBm`;
	const powerSlider = createSlider(10, 40, signalState.transmitterPowerDbm, 1, "180px");
	powerSlider.onValueChangedObservable.add((value) => {
		signalState.transmitterPowerDbm = value;
		powerLabel.text = `Tx Power: ${value.toFixed(0)} dBm`;
	});
	powerRow.addControl(powerLabel);
	powerRow.addControl(powerSlider);
	panel.addControl(powerRow);

	let outageActive = false;
	let beepIntervalId: number | null = null;
	let audioContext: AudioContext | null = null;

	const playBeep = () => {
		if (!audioContext) {
			audioContext = new AudioContext();
		}

		void audioContext.resume();
		const oscillator = audioContext.createOscillator();
		const gain = audioContext.createGain();
		oscillator.type = "sine";
		oscillator.frequency.value = 880;
		gain.gain.value = 0.12;
		oscillator.connect(gain);
		gain.connect(audioContext.destination);
		oscillator.start();
		oscillator.stop(audioContext.currentTime + 0.12);
	};

	scene.onBeforeRenderObservable.add(() => {
		signalLabel.text = `Signal: ${signalState.signalDbm.toFixed(1)} dBm`;
		distanceLabel.text = `Distance: ${signalState.distanceMeters.toFixed(1)} m`;
		shadowLabel.text = signalState.shadowingEnabled ? "Shadowing ON" : "Shadowing OFF";

		const isOutage = signalState.signalDbm < -90;
		outageWarning.isVisible = isOutage;
		outageOverlay.isVisible = isOutage;

		if (isOutage) {
			const pulse = 0.2 + 0.25 * Math.abs(Math.sin(performance.now() * 0.006));
			outageOverlay.alpha = pulse;
		} else {
			outageOverlay.alpha = 0;
		}

		if (isOutage && !outageActive) {
			outageActive = true;
			playBeep();
			beepIntervalId = window.setInterval(playBeep, 1000);
		}

		if (!isOutage && outageActive) {
			outageActive = false;
			if (beepIntervalId !== null) {
				window.clearInterval(beepIntervalId);
				beepIntervalId = null;
			}
		}
	});
}
