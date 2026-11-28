import styled from "styled-components";

export const FooterComponent = styled.footer.attrs({ className: "ui-footer" })`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 20px;
  position: relative;
`;

export const FooterText = styled.p.attrs({ className: "ui-p" })`
  margin: 0;
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.08em;
  text-align: center;
  text-transform: uppercase;
`;
