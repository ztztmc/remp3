export default function VolumeSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <input
      type="range"
      min={0}
      max={100}
      value={value * 100}
      onChange={(e) => onChange(Number(e.target.value) / 100)}
      style={{
        background: `linear-gradient(
          to right,
          rgb(200 200 200) 0%,
          rgb(200 200 200) ${value * 100}%,
          rgb(35 35 35) ${value * 100}%,
          rgb(35 35 35) 100%
        )`,
      }}
      className="cursor-pointer w-full h-0.75 appearance-none rounded-full"
    />
  );
}
