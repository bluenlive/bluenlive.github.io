# _plugins/bluebox_check.rb
# 글에 쓴 박스 이름({: .bluebox-*}, class="bluebox-*")이 _sass/bluenlive/_boxes.scss 에 없으면 빌드할 때 경고함
# 없는 이름을 쓰면 글에는 박스 없이 맨 글자만 나오기 때문
module BlueboxCheck
  SCSS = File.join(__dir__, "..", "_sass", "bluenlive", "_boxes.scss")
  USE = /(?:\{:\s*\.|class=["'])bluebox-([a-z]+)/

  # 정의된 이름: 직접 적은 선택자(.bluebox-spoiler 등)와 색 목록($bluebox-colors)의 이름
  def self.names
    scss = File.read(SCSS, encoding: "utf-8")
    names = scss.scan(/\.bluebox-([a-z]+)/).flatten
    colors = scss[/\$bluebox-colors:\s*\((.*?)\);/m, 1].to_s
    names += colors.scan(/^\s*([a-z]+):/).flatten
    names.uniq
  end
end

Jekyll::Hooks.register :site, :post_read do |site|
  names = BlueboxCheck.names

  (site.posts.docs + site.pages).each do |doc|
    next unless File.file?(doc.path)

    # 머리말까지 포함한 원본 파일을 읽어서 실제 줄 번호를 알려줌
    File.foreach(doc.path, encoding: "utf-8").with_index(1) do |line, number|
      line.scan(BlueboxCheck::USE).flatten.each do |name|
        next if names.include?(name)
        Jekyll.logger.warn "Bluebox:", "#{doc.relative_path}:#{number} bluebox-#{name}는 없는 박스입니다"
      end
    end
  end
end
