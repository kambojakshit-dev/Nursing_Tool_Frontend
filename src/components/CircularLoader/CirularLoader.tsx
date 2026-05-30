import "./CircularLoader.scss";

export const CircularLoader = ({ size = 40, color = "#4f46e5" }) => {
  return (
    <div
      className="circular-loader"
      style={{
        width: size,
        height: size,
        borderColor: `${color} transparent ${color} transparent`,
      }}
    />
  );
};

 
