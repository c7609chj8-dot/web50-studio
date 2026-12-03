"use client";

import { X } from "lucide-react";
import { Modal } from "@/components/Modal";

export function HelpDialog({ onClose }: { onClose: () => void }) {
  return <Modal labelledBy="help-heading" describedBy="help-description" className="project-dialog guide-dialog" onClose={onClose}>
    <div className="detail-header"><span>이용 가이드</span><button type="button" data-initial-focus="true" aria-label="이용 가이드 닫기" onClick={onClose}><X size={21} aria-hidden="true" /></button></div>
    <div className="detail-body"><h2 id="help-heading">PROJECT 50 이용 가이드</h2><p id="help-description">50개 홈페이지 아이디어와 제작 기록을 관리하는 스튜디오입니다.</p>
      <ol><li>전체 프로젝트에서 검색어와 분야·유형·진행 조건으로 찾습니다.</li><li>카드를 열어 상태·주소·메모를 수정하고 저장합니다. 취소하면 원본이 유지됩니다.</li><li>CSV는 현황 확인용이며, 기록 복원에는 JSON 백업을 사용합니다.</li><li>백업 및 복원에서 파일을 검증하고 미리보기·확인 후 적용합니다.</li></ol>
      <p>기록은 현재 브라우저에만 보관됩니다. 다른 기기와 공유되지 않으며 브라우저 데이터를 지우면 없어질 수 있습니다.</p>
      <p>대화상자는 Escape로 닫을 수 있습니다. 모바일 메뉴는 메뉴 닫기를 누르거나 항목을 선택해 닫습니다.</p>
      <button type="button" className="full-close" onClick={onClose}>확인</button>
    </div>
  </Modal>;
}
