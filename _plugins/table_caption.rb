# _plugins/table_caption.rb
# 표 바로 다음 줄의 *...*를 표의 캡션으로 표시함 (이미지, 영상의 캡션과 같은 방식)
#
#   | 항목 | 값 |
#   |---|---|
#   | A | 1 |
#   *캡션*            ← 빈 줄 없이 바로 다음 줄에 씀
#   (빈 줄)
#
# - 표와 캡션 사이에 빈 줄이 있으면 캡션으로 보지 않음 (일반 기울임 문단)
# - 캡션 아래는 빈 줄이거나 글의 끝이어야 함
# - 표에 {: .클래스}를 붙인 경우에는 그 다음 줄에 씀
# - 목록 안의 표는 캡션도 표와 같은 만큼 띄어 씀 (3칸까지)
# - 표에 글이 바로 붙으면 kramdown이 표로 인식하지 않으므로, 변환 전에 빈 줄을 넣어 줌
module TableCaption
  ROW = /\A( {0,3})\|.*\|\s*\z/
  ATTR = /\A {0,3}\{:[^}]*\}\s*\z/
  CAPTION = /\A( {0,3})\*(?!\*).*\S\*\s*\z/
  FENCE = /\A\s*(```|~~~)/

  def self.convert(content)
    lines = content.split(/(?<=\n)/)
    fence = nil

    lines.each_with_index.map do |line, i|
      if (mark = line[FENCE, 1])
        fence = fence.nil? ? mark : (fence == mark ? nil : fence)
        next line
      end
      next line if fence || i.zero?

      indent = line[CAPTION, 1] or next line
      above = i > 1 && lines[i - 1].match?(ATTR) ? lines[i - 2] : lines[i - 1]
      next line unless above[ROW, 1] == indent
      next line unless lines[i + 1].nil? || lines[i + 1].strip.empty?

      eol = line[/\r?\n\z/] || "\n"
      "#{eol}#{line.chomp}#{eol}#{indent}{: .table-caption}#{eol}"
    end.join
  end
end

[:documents, :pages].each do |owner|
  Jekyll::Hooks.register owner, :pre_render do |doc|
    next unless doc.extname == ".md"
    next unless doc.content.include?("|")

    doc.content = TableCaption.convert(doc.content)
  end
end
