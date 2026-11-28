import styled from "styled-components";

export const Eyebrow = styled.p.attrs({ className: "ui-p" })<{
  $align?: "left" | "center";
}>`
  display: flex;
  align-items: center;
  justify-content: ${({ $align }) => ($align === "center" ? "center" : "flex-start")};
  gap: 10px;
  margin: 0 0 10px;
  color: var(--text-eyebrow);
  font-size: var(--font-label);
  font-weight: 650;
  letter-spacing: 0.06em;
  line-height: 1.5;
  text-transform: uppercase;
  text-align: ${({ $align }) => $align || "left"};
  text-shadow: 0 0 18px rgba(76, 170, 255, 0.24);
`;
